import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';

/**
 * "Add child element" with the name of an element that already exists.
 *
 * Reason: the popup rejected every existing name with "already exists", while
 * Ctrl+V / "Paste as child" linked the same element without complaint. Under a
 * parent the add path now links the existing element (the paste path), and only
 * a root add still refuses the name.
 */
const answer: { name: string; type: string } = { name: '', type: 'N' };
const errors: string[] = [];
vi.mock('../../webviewClient/dimensionEditor/tree', () => ({ renderTree: () => {} }));
vi.mock('../../webviewClient/dimensionEditor/detail', () => ({ renderDetail: () => {} }));
vi.mock('../../webviewClient/dimensionEditor/modals', () => ({
  showInfo: () => {},
  showError: (m: string) => { errors.push(m); },
  askInput: () => Promise.resolve({ ...answer }),
}));

type Draft = {
  elements: Record<string, { name: string; type: string; attrs: Record<string, string>; marked: string }>;
  edges: Array<{ parent: string; child: string; weight: number; marked: string; order?: number }>;
  dirty: boolean;
};

describe('promptAddElement with an existing name', () => {
  let promptAddElement: (parent: string | null) => Promise<void>;
  let state: { data: Draft | null; collapsed: Set<string> };

  beforeAll(async () => {
    // `state` calls `acquireVsCodeApi()` at module load; `updateDirty` touches the DOM.
    vi.resetModules();
    const g = globalThis as Record<string, unknown>;
    g.acquireVsCodeApi = () => ({ postMessage: () => { /* no host in the test */ } });
    vi.doMock('../../webviewClient/dimensionEditor/helpers', async (orig) => ({
      ...(await orig<object>()), updateDirty: () => {},
    }));
    ({ promptAddElement } = await import('../../webviewClient/dimensionEditor/addElement'));
    ({ state } = await import('../../webviewClient/dimensionEditor/state') as never);
  });

  beforeEach(() => {
    errors.length = 0;
    state.collapsed = new Set<string>();
    state.data = {
      elements: {
        Total: { name: 'Total', type: 'C', attrs: {}, marked: 'clean' },
        Other: { name: 'Other', type: 'C', attrs: {}, marked: 'clean' },
        A: { name: 'A', type: 'N', attrs: {}, marked: 'clean' },
      },
      edges: [{ parent: 'Other', child: 'A', weight: 1, marked: 'clean', order: 0 }],
      dirty: false,
    };
  });

  it('links the existing element under the parent instead of refusing it', async () => {
    Object.assign(answer, { name: 'A', type: 'N' });
    await promptAddElement('Total');
    expect(errors).toEqual([]);
    expect(state.data!.edges).toContainEqual({ parent: 'Total', child: 'A', weight: 1, marked: 'new', order: 0 });
    expect(state.data!.elements.A.marked).toBe('clean');
    expect(state.data!.dirty).toBe(true);
  });

  it('still refuses an existing name at the top level', async () => {
    Object.assign(answer, { name: 'A', type: 'N' });
    await promptAddElement(null);
    expect(errors).toHaveLength(1);
    expect(state.data!.edges).toHaveLength(1);
  });
});
