import { describe, it, expect } from 'vitest';
import { customRules, parseJsonc, resolveTokenStyles } from '../webviews/themeTokenColorsPure';
import { cssColorToHex, tokenHex } from '../webviewClient/_shared/monacoVscodeTheme';

describe('parseJsonc', () => {
  it('drops comments and trailing commas but keeps // inside strings', () => {
    const text = '{\n  // note\n  "$schema": "vscode://schemas/color-theme", /* x */\n  "a": [1, 2,],\n  "b": "x,}",\n}';
    expect(parseJsonc(text)).toEqual({ $schema: 'vscode://schemas/color-theme', a: [1, 2], b: 'x,}' });
  });
});

describe('resolveTokenStyles', () => {
  const rules = [
    { scope: ['keyword', 'keyword.control'], settings: { foreground: '#FFAA7A', fontStyle: 'bold' } },
    { scope: 'comment, string.quoted', settings: { foreground: '#7F93B0', fontStyle: 'italic' } },
    { scope: ['entity.name.section.ti'], settings: { foreground: '#F26B1D', fontStyle: 'bold underline' } },
    { scope: ['comment.line.pro-header.ti'], settings: { fontStyle: '' } },
    { scope: 'source.ti keyword.control', settings: { foreground: '#000000' } },
    { settings: { foreground: '#111111' } },
  ];

  it('takes the longest dot-prefix selector', () => {
    const got = resolveTokenStyles(rules, ['keyword.control.ti', 'entity.name.section.ti', 'keywordx']);
    expect(got['keyword.control.ti']).toEqual({ foreground: '#FFAA7A', fontStyle: 'bold' });
    expect(got['entity.name.section.ti']).toEqual({ foreground: '#F26B1D', fontStyle: 'bold underline' });
    expect(got['keywordx']).toBeUndefined();
  });

  it('resolves foreground and font style independently', () => {
    const got = resolveTokenStyles(rules, ['comment.line.pro-header.ti', 'string.quoted.single.ti']);
    expect(got['comment.line.pro-header.ti']).toEqual({ foreground: '#7F93B0', fontStyle: '' });
    expect(got['string.quoted.single.ti']).toEqual({ foreground: '#7F93B0', fontStyle: 'italic' });
  });

  it('lets a later rule win a tie', () => {
    const got = resolveTokenStyles(
      [{ scope: 'string', settings: { foreground: '#111111' } }, { scope: 'string', settings: { foreground: '#222222' } }],
      ['string.quoted.single.ti'],
    );
    expect(got['string.quoted.single.ti']).toEqual({ foreground: '#222222' });
  });
});

describe('customRules', () => {
  const rule = (fg: string) => ({ scope: 'comment', settings: { foreground: fg } });
  it('puts the global rules first and the block of the active theme last', () => {
    const setting = {
      textMateRules: [rule('#111111')],
      '[Dark Modern]': { textMateRules: [rule('#222222')] },
      '[Light Modern]': { textMateRules: [rule('#333333')] },
    };
    const rules = customRules(setting, 'Dark Modern');
    expect(rules.map((r) => r.settings?.foreground)).toEqual(['#111111', '#222222']);
    // Appended after the theme, the block wins the tie.
    expect(resolveTokenStyles([rule('#000000'), ...rules], ['comment.line'])['comment.line'].foreground).toBe('#222222');
  });

  it('takes nothing from a missing or malformed setting', () => {
    expect(customRules(undefined, 'X')).toEqual([]);
    expect(customRules({ textMateRules: 'no list' }, 'X')).toEqual([]);
  });
});

describe('colors for Monaco', () => {
  it('turns CSS colors into hex and rejects other values', () => {
    expect(cssColorToHex(' #13294B ')).toBe('#13294B');
    expect(cssColorToHex('rgba(242, 107, 29, 0.33)')).toBe('#f26b1d54');
    expect(cssColorToHex('rgb(0, 0, 255)')).toBe('#0000ff');
    expect(cssColorToHex('"Segoe UI", sans-serif')).toBeUndefined();
    expect(cssColorToHex('13px')).toBeUndefined();
  });

  it('gives token rules 6 or 8 digits without the hash', () => {
    expect(tokenHex('#F26B1D')).toBe('F26B1D');
    expect(tokenHex('#abc')).toBe('aabbcc');
    expect(tokenHex('#F26B1D55')).toBe('F26B1D55');
    expect(tokenHex('red')).toBeUndefined();
    expect(tokenHex(undefined)).toBeUndefined();
  });
});
