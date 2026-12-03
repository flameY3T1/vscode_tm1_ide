import { apiRequest } from './client';
import { INTERACTIVE_CAP_MS } from './timeouts';
import type { Tm1Config, Tm1Response } from './transport/types';

/**
 * How ONE execution makes itself findable on the server, so cancel stops this
 * run and not a parallel run of the same process in the same session (where
 * name, session and `Function`/`Description` are all equal). Measured
 * 2026-11-28, 11.8 and 12.x — see docs/architecture/run-indicator.md.
 */
export interface ExecutionTag {
  /** v11: headers that TM1 shows on this run's own thread (`/Threads` Context). */
  headers?: Record<string, string>;
  /** v12: start as `Prefer: respond-async` (see `postExecution`). */
  async?: {
    /** Receives the request id, the prefix of this run's Job id, once TM1 accepted the run. */
    onJob: (requestId: string) => void;
    /** False once nobody waits for the run any more — polling stops instead of re-logging in. */
    isLive: () => boolean;
  };
}

const POLL_MIN_MS = 50;
const POLL_MAX_MS = 2000;

function header(res: Tm1Response<string>, name: string): string | undefined {
  const v = res.headers?.[name];
  return Array.isArray(v) ? v[0] : v;
}

/**
 * POST an execution (`tm1.ExecuteWithReturn`, `ExecuteProcessWithReturn`) and
 * return its answer as if it had been synchronous.
 *
 * With `tag.async` (v12 only): sent as `Prefer: respond-async`. TM1 answers `202` at once;
 * its `request-id` is the Job id without the `-00` suffix, `location` the
 * `_async('…')` resource. Polling that answers `202` while running, then `200`
 * with the run's own status in the `asyncresult` header and the usual body — a
 * cancelled run is `200` + `asyncresult: 500` + code 174, so the status MUST come
 * from the header. A server that ignores `Prefer` answers synchronously; that
 * answer is returned as it is.
 */
export async function postExecution(
  path: string, body: string, timeoutMs: number, cfg: Tm1Config,
  extraHeaders: Record<string, string> | undefined, tag: ExecutionTag | undefined,
): Promise<Tm1Response<string>> {
  const job = tag?.async;
  if (!job) {
    const headers = tag?.headers ? { ...extraHeaders, ...tag.headers } : extraHeaders;
    return apiRequest('POST', path, body, timeoutMs, cfg, headers);
  }
  const res = await apiRequest('POST', path, body, timeoutMs, cfg, { ...extraHeaders, Prefer: 'respond-async' });
  if (res.statusCode !== 202) { return res; }
  const requestId = header(res, 'request-id');
  const asyncPath = /_async\('[^']+'\)/.exec(header(res, 'location') ?? '')?.[0];
  if (!requestId || !asyncPath) {
    // The run started, but without these two it can neither be followed nor cancelled.
    throw new Error('TM1 accepted the run (HTTP 202) without request-id/location; its outcome is unknown. See "Show Server Activity (Threads / Jobs)".');
  }
  job.onJob(requestId);
  for (let wait = POLL_MIN_MS; ; wait = Math.min(wait * 2, POLL_MAX_MS)) {
    await new Promise(r => setTimeout(r, wait));
    if (!job.isLive()) {
      throw new Error('Stopped following the run; it may still be running on TM1.');
    }
    const poll = await apiRequest('GET', asyncPath, undefined, INTERACTIVE_CAP_MS, cfg);
    // 429: a gateway's request limit, not the run's answer — keep waiting.
    if (poll.statusCode === 202 || poll.statusCode === 429) { continue; }
    const status = Number(header(poll, 'asyncresult'));
    if (poll.statusCode !== 200) { return poll; }
    // The 200 is the poll's own status, never the run's: without a readable header nothing is known.
    if (!Number.isInteger(status) || status < 100 || status > 599) {
      throw new Error('TM1 finished the run without a readable status (asyncresult); its outcome is unknown. See "Show Server Activity (Threads / Jobs)".');
    }
    return { statusCode: status, body: poll.body };
  }
}
