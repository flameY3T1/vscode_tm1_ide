import type * as monacoType from 'monaco-editor';
import { defineVscodeThemes } from '../_shared/monacoVscodeTheme';

/** Monarch token -> scope of syntaxes/rules.tmLanguage.json, so a theme colors both editors alike. */
const TOKEN_SCOPES: Record<string, string> = {
  'comment': 'comment.line.number-sign.tm1rules',
  'string': 'string.quoted.single.tm1rules',
  'string.cellref': 'string.quoted.single.tm1rules',
  'number': 'constant.numeric.tm1rules',
  'keyword.section': 'keyword.control.section.tm1rules',
  'keyword.control': 'keyword.control.tm1rules',
  'keyword.ruletype': 'storage.type.rule.tm1rules',
  'keyword.feeder': 'keyword.operator.feeder.tm1rules',
  'keyword.dimelem': 'variable.other.tm1rules',
  // One Monarch bucket for all builtins: the grammar's DB/math/string split is not available here.
  'type.identifier': 'support.function.math.tm1rules',
  'identifier': 'variable.other.tm1rules',
  'identifier.cellref': 'variable.other.cell-ref.tm1rules',
  'delimiter.cellref': 'variable.other.cell-ref.tm1rules',
  'operator': 'keyword.operator.tm1rules',
};

const SECTION_KEYWORDS = ['SKIPCHECK', 'FEEDERS', 'FEEDSTRINGS', 'STET', 'CONTINUE'];
const CONTROL_FLOW     = ['IF', 'ELSE', 'ELSEIF', 'ENDIF'];

export function registerRulesLanguage(
  monaco: typeof monacoType,
  builtins: string[],
): void {
  monaco.languages.register({ id: 'tm1rules', extensions: ['.rux'] });

  monaco.languages.setLanguageConfiguration('tm1rules', {
    comments: { lineComment: '#' },
    brackets: [['(', ')'], ['[', ']']],
    autoClosingPairs: [
      { open: '(', close: ')' },
      { open: '[', close: ']' },
      { open: "'", close: "'", notIn: ['string'] },
      { open: '"', close: '"', notIn: ['string'] },
    ],
    surroundingPairs: [
      { open: '(', close: ')' },
      { open: '[', close: ']' },
      { open: "'", close: "'" },
      { open: '"', close: '"' },
    ],
  });

  monaco.languages.setMonarchTokensProvider('tm1rules', {
    ignoreCase: true,
    defaultToken: '',
    sectionKeywords: SECTION_KEYWORDS,
    controlFlow: CONTROL_FLOW,
    builtins: builtins,
    tokenizer: {
      root: [
        [/#.*$/, 'comment'],
        [/'(?:''|[^'])*'/, 'string'],
        [/"(?:""|[^"])*"/, 'string'],
        // Rule type prefix after '=' (C:, N:, S:) — token the letter only
        [/(=)(\s*)([CNS])(:)/, ['operator', '', 'keyword.ruletype', 'delimiter']],
        // Feeder operator =>
        [/=>/, 'keyword.feeder'],
        // !DimensionName element iterator
        [/![A-Za-z_][A-Za-z0-9_]*/, 'keyword.dimelem'],
        // [cell reference]  ['Dim':'Elem']
        [/\[/, { token: 'delimiter.cellref', next: '@cellref' }],
        [/\b\d+(?:\.\d+)?\b/, 'number'],
        [/[a-zA-Z_][a-zA-Z0-9_]*/, {
          cases: {
            '@sectionKeywords': 'keyword.section',
            '@controlFlow': 'keyword.control',
            '@builtins': 'type.identifier',
            '@default': 'identifier',
          },
        }],
        [/[@=<>!]+/, 'operator'],
        [/[;,.]/, 'delimiter'],
      ],
      cellref: [
        [/\]/, { token: 'delimiter.cellref', next: '@pop' }],
        [/'(?:''|[^'])*'/, 'string.cellref'],
        [/"(?:""|[^"])*"/, 'string.cellref'],
        [/!/, 'keyword.dimelem'],
        [/[a-zA-Z_][a-zA-Z0-9_]*/, 'identifier.cellref'],
        [/[:,]/, 'delimiter.cellref'],
        [/\s+/, ''],
        [/./, 'cellref.content'],
      ],
    },
  });

  defineVscodeThemes(monaco, 'tm1rules', {
    dark: [
      { token: 'comment', foreground: '6a9955', fontStyle: 'italic' },
      { token: 'string', foreground: 'ce9178' },
      { token: 'string.cellref', foreground: 'ce9178' },
      { token: 'number', foreground: 'b5cea8' },
      { token: 'keyword.section', foreground: 'c586c0' },
      { token: 'keyword.control', foreground: '569cd6' },
      { token: 'keyword.ruletype', foreground: 'c586c0' },
      { token: 'keyword.feeder', foreground: 'c586c0' },
      { token: 'keyword.dimelem', foreground: '9cdcfe', fontStyle: 'italic' },
      { token: 'type.identifier', foreground: 'dcdcaa' },
      { token: 'identifier', foreground: '9cdcfe' },
      { token: 'identifier.cellref', foreground: '4ec9b0' },
      { token: 'delimiter.cellref', foreground: '4ec9b0' },
      { token: 'operator', foreground: 'd4d4d4' },
    ],
    light: [
      { token: 'comment', foreground: '008000', fontStyle: 'italic' },
      { token: 'string', foreground: 'a31515' },
      { token: 'string.cellref', foreground: 'a31515' },
      { token: 'number', foreground: '098658' },
      { token: 'keyword.section', foreground: 'af00db' },
      { token: 'keyword.control', foreground: '0000ff' },
      { token: 'keyword.ruletype', foreground: 'af00db' },
      { token: 'keyword.feeder', foreground: 'af00db' },
      { token: 'keyword.dimelem', foreground: '267f99', fontStyle: 'italic' },
      { token: 'type.identifier', foreground: '795e26' },
      { token: 'identifier', foreground: '001080' },
      { token: 'identifier.cellref', foreground: '267f99' },
      { token: 'delimiter.cellref', foreground: '267f99' },
    ],
  }, TOKEN_SCOPES);
}
