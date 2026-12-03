import type * as monacoType from 'monaco-editor';
import { formatMdx } from '../../mdx/formatMdxPure';
import { MDX_KEYWORDS, MDX_FUNCTION_WORDS } from '../../mdx/mdxFunctions';
import { defineVscodeThemes } from '../_shared/monacoVscodeTheme';

/** Monarch token -> scope of syntaxes/tm1mdx.tmLanguage.json, so a theme colors both editors alike. */
const TOKEN_SCOPES: Record<string, string> = {
  'comment': 'comment.line.mdx',
  'string': 'string.quoted.double.mdx',
  'number': 'constant.numeric.mdx',
  'keyword': 'keyword.control.mdx',
  'predefined': 'support.function.mdx',
  'identifier.bracketed': 'variable.other.member.mdx',
  'operator': 'keyword.operator.mdx',
};

export function registerMdxLanguage(monaco: typeof monacoType): void {
  monaco.languages.register({ id: 'mdx', extensions: ['.mdx'] });

  monaco.languages.setLanguageConfiguration('mdx', {
    comments: { lineComment: '--', blockComment: ['/*', '*/'] },
    brackets: [['(', ')'], ['[', ']'], ['{', '}']],
    autoClosingPairs: [
      { open: '(', close: ')' },
      { open: '[', close: ']' },
      { open: '{', close: '}' },
      { open: '"', close: '"', notIn: ['string'] },
      { open: "'", close: "'", notIn: ['string'] },
    ],
    surroundingPairs: [
      { open: '(', close: ')' },
      { open: '[', close: ']' },
      { open: '{', close: '}' },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
  });

  // Shift+Alt+F / context menu "Format Document" in every mdx editor (runner + popup).
  monaco.languages.registerDocumentFormattingEditProvider('mdx', {
    provideDocumentFormattingEdits(model) {
      const text = model.getValue();
      const formatted = formatMdx(text);
      if (formatted === text) { return []; }
      return [{ range: model.getFullModelRange(), text: formatted }];
    },
  });

  monaco.languages.setMonarchTokensProvider('mdx', {
    ignoreCase: true,
    defaultToken: '',
    // One list for completion and colouring, split into the same two groups as
    // the TextMate grammar. ignoreCase=true, so one case form is enough.
    keywords: MDX_KEYWORDS,
    functions: MDX_FUNCTION_WORDS,
    tokenizer: {
      root: [
        // Block comment
        [/\/\*/, { token: 'comment', next: '@comment' }],
        // Line comment — both servers take `//` as well (measured 2026-11-21).
        [/(?:--|\/\/).*$/, 'comment'],
        // String literals (double + single quoted)
        [/"(?:""|[^"])*"/, 'string'],
        [/'(?:''|[^'])*'/, 'string'],
        // Numbers
        [/\b\d+(?:\.\d+)?\b/, 'number'],
        // Bracketed identifier (MDX uses [Member] widely)
        [/\[[^\]]*\]/, 'identifier.bracketed'],
        // Keywords / identifiers
        [/[A-Za-z_][A-Za-z0-9_]*/, {
          cases: {
            '@keywords': 'keyword',
            '@functions': 'predefined',
            '@default': 'identifier',
          },
        }],
        // Operators + punctuation
        [/[=<>!]+/, 'operator'],
        [/[+\-*/:.]/, 'operator'],
        [/[,;]/, 'delimiter'],
      ],
      comment: [
        [/[^*/]+/, 'comment'],
        [/\*\//, { token: 'comment', next: '@pop' }],
        [/./, 'comment'],
      ],
    },
  });

  defineVscodeThemes(monaco, 'mdx', {
    dark: [
      { token: 'comment', foreground: '6a9955', fontStyle: 'italic' },
      { token: 'string', foreground: 'ce9178' },
      { token: 'number', foreground: 'b5cea8' },
      { token: 'keyword', foreground: 'c586c0' },
      { token: 'predefined', foreground: 'dcdcaa' },
      { token: 'identifier.bracketed', foreground: '9cdcfe' },
      { token: 'identifier', foreground: 'd4d4d4' },
      { token: 'operator', foreground: 'd4d4d4' },
      { token: 'delimiter', foreground: 'd4d4d4' },
    ],
    light: [
      { token: 'comment', foreground: '008000', fontStyle: 'italic' },
      { token: 'string', foreground: 'a31515' },
      { token: 'number', foreground: '098658' },
      { token: 'keyword', foreground: 'af00db' },
      { token: 'predefined', foreground: '795e26' },
      { token: 'identifier.bracketed', foreground: '001080' },
    ],
  }, TOKEN_SCOPES);
}
