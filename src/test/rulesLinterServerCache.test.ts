import { describe, it, expect, vi } from 'vitest';
import { lintRulesServer } from '../tiLogicVisualizer/rulesLinter/lintServer';
import type { ApiRequestFn } from '../tiLogicVisualizer/rulesLinter';

/**
 * The server lint runs after every typing pause. With a connection scope it reuses
 * what it read (cube dimensions, element sets) instead of reloading every element
 * of every named dimension each time; a failed read is not kept.
 */
const RULE = "['Region':'North'] = N: 1;\n";
const elements = JSON.stringify({ value: [{ Name: 'North' }] });

function countingApi(fail = false) {
  const calls: string[] = [];
  const api: ApiRequestFn = async (_m, path) => {
    calls.push(path);
    return fail ? { statusCode: 500, body: '' } : { statusCode: 200, body: elements };
  };
  return { api, calls };
}

describe('lintRulesServer server-data reuse', () => {
  it('reads each path once per scope across lint runs', async () => {
    const { api, calls } = countingApi();
    await lintRulesServer(RULE, api, 'scope-a');
    await lintRulesServer(RULE, api, 'scope-a');
    expect(calls).toHaveLength(1);
    await lintRulesServer(RULE, api, 'scope-b');
    expect(calls).toHaveLength(2);
  });

  it('reloads without a scope and after a failed read', async () => {
    const plain = countingApi();
    await lintRulesServer(RULE, plain.api);
    await lintRulesServer(RULE, plain.api);
    expect(plain.calls).toHaveLength(2);

    const failing = countingApi(true);
    await lintRulesServer(RULE, failing.api, 'scope-fail');
    await lintRulesServer(RULE, failing.api, 'scope-fail');
    expect(failing.calls).toHaveLength(2);
  });

  it('a late failure of an expired request keeps the newer entry', async () => {
    let now = 1_000_000;
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
    try {
      const pending: Array<(r: { statusCode: number; body: string }) => void> = [];
      let calls = 0;
      const api: ApiRequestFn = () => { calls++; return new Promise(r => pending.push(r)); };
      const a = lintRulesServer(RULE, api, 'scope-race');
      await vi.waitFor(() => expect(pending).toHaveLength(1));
      now += 60_000;                                  // A outlives the TTL
      const b = lintRulesServer(RULE, api, 'scope-race');
      await vi.waitFor(() => expect(pending).toHaveLength(2));
      pending[1]!({ statusCode: 200, body: elements }); // B succeeds
      await b;
      pending[0]!({ statusCode: 500, body: '' });       // then A fails
      await a;
      await lintRulesServer(RULE, api, 'scope-race');
      expect(calls).toBe(2);
    } finally { clock.mockRestore(); }
  });
});
