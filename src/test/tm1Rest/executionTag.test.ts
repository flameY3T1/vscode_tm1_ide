import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../tm1Rest/client', () => ({ apiRequest: vi.fn() }));

import { apiRequest } from '../../tm1Rest/client';
import { postExecution } from '../../tm1Rest/executionTag';
import type { Tm1Config } from '../../tm1Rest/transport/types';

const v12 = { version: 'v12' } as Tm1Config;
const v11 = { version: 'v11' } as Tm1Config;
const mocked = vi.mocked(apiRequest);

// Shapes measured on v12 :4444 (2026-11-28).
const accepted = { statusCode: 202, body: '', headers: { 'request-id': 'req-1', location: "../_async('a-1')" } };
const running = { statusCode: 202, body: '', headers: {} };
const done = (status: string, body: string) => ({ statusCode: 200, body, headers: { asyncresult: status } });

describe('postExecution', () => {
  beforeEach(() => { mocked.mockReset(); });

  it('v11: sends the tag headers on a plain synchronous POST', async () => {
    mocked.mockResolvedValueOnce({ statusCode: 201, body: 'ok' });
    await postExecution('P', '{}', 0, v11, { a: '1' }, { headers: { 'TM1-SessionContext': 'x' } });
    expect(mocked).toHaveBeenCalledWith('POST', 'P', '{}', 0, v11, { a: '1', 'TM1-SessionContext': 'x' });
  });

  it('v12: reports the request id, polls, and returns the run status from asyncresult', async () => {
    mocked.mockResolvedValueOnce(accepted).mockResolvedValueOnce(running)
      .mockResolvedValueOnce(done('201', '{"ProcessExecuteStatusCode":"CompletedSuccessfully"}'));
    const onJob = vi.fn();
    const res = await postExecution('P', '{}', 0, v12, undefined, { async: { onJob, isLive: () => true } });
    expect(onJob).toHaveBeenCalledWith('req-1');
    expect(mocked.mock.calls[0]?.[5]).toMatchObject({ Prefer: 'respond-async' });
    expect(mocked.mock.calls[1]?.slice(0, 4)).toEqual(['GET', "_async('a-1')", undefined, 5_000]);
    expect(res).toEqual({ statusCode: 201, body: '{"ProcessExecuteStatusCode":"CompletedSuccessfully"}' });
  });

  it('v12: a cancelled run polls as 200 but comes back as its own 500', async () => {
    const cancelled = '{"error":{"code":"174","message":"Der Vorgang wurde abgebrochen."}}';
    mocked.mockResolvedValueOnce(accepted).mockResolvedValueOnce(done('500', cancelled));
    const res = await postExecution('P', '{}', 0, v12, undefined, { async: { onJob: vi.fn(), isLive: () => true } });
    expect(res).toEqual({ statusCode: 500, body: cancelled });
  });

  it('v12: a server that ignores Prefer answers synchronously, returned as is', async () => {
    const sync = { statusCode: 201, body: 'sync' };
    mocked.mockResolvedValueOnce(sync);
    const onJob = vi.fn();
    expect(await postExecution('P', '{}', 0, v12, undefined, { async: { onJob, isLive: () => true } })).toBe(sync);
    expect(onJob).not.toHaveBeenCalled();
  });

  it('v12: a 202 without request-id/location fails loudly', async () => {
    mocked.mockResolvedValueOnce({ statusCode: 202, body: '', headers: {} });
    await expect(postExecution('P', '{}', 0, v12, undefined, { async: { onJob: vi.fn(), isLive: () => true } })).rejects.toThrow(/outcome is unknown/);
  });

  it.each([
    ['missing', {}],
    ['empty', { asyncresult: '' }],
    ['garbage', { asyncresult: 'x' }],
  ])('v12: a final 200 poll with a %s asyncresult is no success', async (_name, headers) => {
    const err = '{"error":{"code":"1","message":"boom"}}';
    mocked.mockResolvedValueOnce(accepted).mockResolvedValueOnce({ statusCode: 200, body: err, headers });
    await expect(postExecution('P', '{}', 0, v12, undefined, { async: { onJob: vi.fn(), isLive: () => true } }))
      .rejects.toThrow(/without a readable status/);
  });

  it('v12: a 429 from a gateway while polling is no answer, polling goes on', async () => {
    mocked.mockResolvedValueOnce(accepted).mockResolvedValueOnce({ statusCode: 429, body: '' })
      .mockResolvedValueOnce(done('201', 'ok'));
    expect(await postExecution('P', '{}', 0, v12, undefined, { async: { onJob: vi.fn(), isLive: () => true } }))
      .toEqual({ statusCode: 201, body: 'ok' });
  });

  it('v12: stops polling once nobody follows the run', async () => {
    mocked.mockResolvedValueOnce(accepted);
    await expect(postExecution('P', '{}', 0, v12, undefined, { async: { onJob: vi.fn(), isLive: () => false } }))
      .rejects.toThrow(/Stopped following/);
    expect(mocked).toHaveBeenCalledTimes(1);
  });
});
