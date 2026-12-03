import type * as monacoType from 'monaco-editor';
import { defineVscodeThemes } from '../_shared/monacoVscodeTheme';

/** Monarch token -> scope of syntaxes/ti.tmLanguage.json, so a theme colors both editors alike. */
const TOKEN_SCOPES: Record<string, string> = {
  'comment': 'comment.line.number-sign.ti',
  'comment.header': 'comment.line.pro-header.ti',
  'string': 'string.quoted.single.ti',
  'number': 'constant.numeric.ti',
  'keyword': 'keyword.other.unit.ti',
  'keyword.control': 'keyword.control.ti',
  // One Monarch bucket for all builtins: the grammar's cube/cell split is not available here.
  'type.identifier': 'support.function.system.ti',
  'identifier': 'variable.other.readwrite.ti',
  'metatag': 'entity.name.section.ti',
  'operator': 'keyword.operator.ti',
};

const CONTROL_FLOW = [
  'IF', 'ELSE', 'ELSEIF', 'ENDIF',
  'WHILE', 'END',
  'FOR', 'NEXT',
];

const KEYWORDS = [
  'ProcessError', 'ProcessQuit', 'ProcessBreak', 'Break',
  'ItemReject', 'ItemSkip',
  'StringGlobalVariable', 'NumericGlobalVariable',
];

export function registerTiLanguage(
  monaco: typeof monacoType,
  builtins: string[],
): void {
  monaco.languages.register({ id: 'ti', extensions: ['.ti', '.pro'] });

  monaco.languages.setLanguageConfiguration('ti', {
    comments: { lineComment: '#' },
    brackets: [['(', ')'], ['[', ']'], ['{', '}']],
    autoClosingPairs: [
      { open: '(', close: ')' },
      { open: '[', close: ']' },
      { open: '{', close: '}' },
      { open: "'", close: "'", notIn: ['string'] },
      { open: '"', close: '"', notIn: ['string'] },
    ],
    surroundingPairs: [
      { open: '(', close: ')' },
      { open: '[', close: ']' },
      { open: '{', close: '}' },
      { open: "'", close: "'" },
      { open: '"', close: '"' },
    ],
  });

  monaco.languages.setMonarchTokensProvider('ti', {
    ignoreCase: true,
    defaultToken: '',
    keywords: KEYWORDS,
    controlFlow: CONTROL_FLOW,
    builtins: builtins,
    tokenizer: {
      root: [
        [/^57[2345],\d*\s*$/, 'metatag'],
        [/^#\*{4}(?:Begin|End):.*$/, 'metatag'],
        [/^(?!57[2345],)\d+,.*$/, 'comment.header'],
        [/#.*$/, 'comment'],
        [/'(?:''|[^'])*'/, 'string'],
        [/"(?:""|[^"])*"/, 'string'],
        [/\b\d+(?:\.\d+)?\b/, 'number'],
        [/[a-zA-Z_][a-zA-Z0-9_]*/, {
          cases: {
            '@controlFlow': 'keyword.control',
            '@keywords': 'keyword',
            '@builtins': 'type.identifier',
            '@default': 'identifier',
          },
        }],
        [/[@=<>!]+/, 'operator'],
        [/[;,.]/, 'delimiter'],
      ],
    },
  });

  defineVscodeThemes(monaco, 'ti', {
    dark: [
      { token: 'comment', foreground: '6a9955', fontStyle: 'italic' },
      { token: 'comment.header', foreground: '808080' },
      { token: 'string', foreground: 'ce9178' },
      { token: 'number', foreground: 'b5cea8' },
      { token: 'keyword', foreground: 'c586c0' },
      { token: 'keyword.control', foreground: '569cd6' },
      { token: 'type.identifier', foreground: 'dcdcaa' },
      { token: 'identifier', foreground: '9cdcfe' },
      { token: 'metatag', foreground: '4ec9b0', fontStyle: 'bold' },
      { token: 'operator', foreground: 'd4d4d4' },
    ],
    light: [
      { token: 'comment', foreground: '008000', fontStyle: 'italic' },
      { token: 'comment.header', foreground: '808080' },
      { token: 'string', foreground: 'a31515' },
      { token: 'number', foreground: '098658' },
      { token: 'keyword', foreground: 'af00db' },
      { token: 'keyword.control', foreground: '0000ff' },
      { token: 'type.identifier', foreground: '795e26' },
      { token: 'identifier', foreground: '001080' },
      { token: 'metatag', foreground: '267f99', fontStyle: 'bold' },
    ],
  }, TOKEN_SCOPES);
}
