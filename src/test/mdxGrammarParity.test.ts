import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { MDX_KEYWORDS, MDX_FUNCTION_WORDS } from '../mdx/mdxFunctions';

// The TextMate grammar (notebook cells, .mdx files) is JSON and cannot import
// the lists the completion and the Monaco colouring share. Until 2026-11-21 it
// was a third hand-kept copy: it coloured EXISTS, ELEMENT and ROLLUP, which
// both servers reject, and missed what the completion offered.
// Rewrite after a list change: UPDATE_MDX_GRAMMAR=1 npx vitest --run src/test/mdxGrammarParity.test.ts
const FILE = path.resolve(__dirname, '../../syntaxes/tm1mdx.tmLanguage.json');

function expected(): { keywords: string; functions: string } {
  return {
    keywords: `(?i)\\b(${MDX_KEYWORDS.join('|')})\\b`,
    functions: `(?i)\\b(${MDX_FUNCTION_WORDS.join('|')})\\b`,
  };
}

describe('tm1mdx.tmLanguage.json follows mdxFunctions', () => {
  it('keyword and function patterns name exactly the shared lists', () => {
    let text = fs.readFileSync(FILE, 'utf8');
    type Grammar = { patterns: Array<{ name: string; match?: string }> };
    const find = (name: string) => (JSON.parse(text) as Grammar).patterns.find((p) => p.name === name)?.match;
    const want = expected();
    if (process.env.UPDATE_MDX_GRAMMAR === '1') {
      // Textual swap of the two strings only — the file keeps its layout.
      text = text
        .replace(JSON.stringify(find('keyword.control.mdx')), () => JSON.stringify(want.keywords))
        .replace(JSON.stringify(find('support.function.mdx')), () => JSON.stringify(want.functions));
      fs.writeFileSync(FILE, text);
    }
    const kw = { match: find('keyword.control.mdx') };
    const fn = { match: find('support.function.mdx') };
    expect(kw.match).toBe(want.keywords);
    expect(fn.match).toBe(want.functions);
  });
});
