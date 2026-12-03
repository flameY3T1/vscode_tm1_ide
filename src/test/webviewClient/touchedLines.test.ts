import { describe, it, expect } from 'vitest';
import { touchedLinesWithCodeNeighbors } from '../../webviewClient/_shared/touchedLines';

const model = (lines: string[]) => ({
  getLineCount: () => lines.length,
  getLineContent: (n: number) => lines[n - 1],
});
const edit = (start: number, end = start) => ({ range: { startLineNumber: start, endLineNumber: end } });

describe('touchedLinesWithCodeNeighbors', () => {
  it('widens past blank and comment lines to the next code line on both sides', () => {
    const m = model(['a = 1;', '', '# note', 'b = 2;', '', 'c = 3;', 'd = 4;']);
    expect([...touchedLinesWithCodeNeighbors(m, [edit(4)])].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('stays inside the document', () => {
    const m = model(['x;', 'y;']);
    expect([...touchedLinesWithCodeNeighbors(m, [edit(1, 2)])].sort()).toEqual([1, 2]);
  });
});
