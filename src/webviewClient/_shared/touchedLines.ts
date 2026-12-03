/**
 * Lines an edit touched, widened up and down to the next code line (not blank,
 * not a `#` comment). TM1 often points a compile error at the line above the
 * actual mistake, so a marker there must clear as well. 1-based line numbers.
 */
export function touchedLinesWithCodeNeighbors(
  model: { getLineCount(): number; getLineContent(n: number): string },
  changes: ReadonlyArray<{ range: { startLineNumber: number; endLineNumber: number } }>,
): Set<number> {
  const lineCount = model.getLineCount();
  const isCode = (n: number): boolean => {
    if (n < 1 || n > lineCount) { return false; }
    const text = model.getLineContent(n).trim();
    return text !== '' && !text.startsWith('#');
  };
  const touched = new Set<number>();
  const addWithCodeNeighbors = (n: number): void => {
    if (n >= 1 && n <= lineCount) { touched.add(n); }
    for (let l = n - 1; l >= 1; l--) { touched.add(l); if (isCode(l)) { break; } }
    for (let l = n + 1; l <= lineCount; l++) { touched.add(l); if (isCode(l)) { break; } }
  };
  for (const ch of changes) {
    for (let l = ch.range.startLineNumber; l <= ch.range.endLineNumber; l++) {
      addWithCodeNeighbors(l);
    }
  }
  return touched;
}
