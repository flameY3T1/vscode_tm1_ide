/**
 * Reads token colors out of a VS Code color theme file. A Monaco editor inside
 * a webview gets the workbench colors as CSS variables, but never the theme's
 * `tokenColors`; the host resolves them here for the scopes a webview asks for.
 */

import type { TokenStyle } from '../webviewClient/_shared/themeTokensProtocol';

export interface TextMateRule {
  scope?: string | string[];
  settings?: TokenStyle;
}

/** `JSON.parse` for theme files, which may carry comments and trailing commas. */
export function parseJsonc(text: string): unknown {
  let out = '';
  let i = 0;
  const n = text.length;
  while (i < n) {
    const c = text[i];
    if (c === '"') {
      // Copy a string as one piece, so `//` inside a URL is never a comment.
      const start = i;
      i++;
      while (i < n && text[i] !== '"') { i += text[i] === '\\' ? 2 : 1; }
      i++;
      out += text.slice(start, i);
    } else if (c === '/' && text[i + 1] === '/') {
      while (i < n && text[i] !== '\n') { i++; }
    } else if (c === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? n : end + 2;
    } else {
      if (c === '}' || c === ']') {
        // A copied string ends with a quote, so a trailing comma here is syntax.
        const trimmed = out.trimEnd();
        if (trimmed.endsWith(',')) { out = trimmed.slice(0, -1); }
      }
      out += c;
      i++;
    }
  }
  return JSON.parse(out);
}

/**
 * The `textMateRules` of `editor.tokenColorCustomizations`, the global ones
 * first and the `[<theme id>]` block last: appended after the theme's rules,
 * a later rule wins a tie in `resolveTokenStyles`, as in VS Code.
 */
export function customRules(setting: unknown, themeId: string): TextMateRule[] {
  const rules = (x: unknown): TextMateRule[] => {
    const list = (x as { textMateRules?: unknown } | null | undefined)?.textMateRules;
    return Array.isArray(list) ? list as TextMateRule[] : [];
  };
  const block = (setting as Record<string, unknown> | null | undefined)?.[`[${themeId}]`];
  return [...rules(setting), ...rules(block)];
}

/**
 * The style each scope gets from `rules`: the longest selector that is a
 * dot-prefix of the scope wins, a later rule wins a tie, and `foreground` and
 * `fontStyle` are resolved independently (as TextMate does). A scope no rule
 * styles is absent from the result.
 */
export function resolveTokenStyles(rules: TextMateRule[], scopes: string[]): Record<string, TokenStyle> {
  const result: Record<string, TokenStyle> = {};
  for (const target of scopes) {
    const style: TokenStyle = {};
    let fgLen = -1;
    let fsLen = -1;
    for (const rule of rules) {
      const settings = rule?.settings;
      if (!settings) { continue; }
      const selectors = Array.isArray(rule.scope) ? rule.scope : String(rule.scope ?? '').split(',');
      for (const raw of selectors) {
        const sel = String(raw).trim();
        // shortcut: descendant selectors ("a b") are skipped, upgrade when a theme needs them for these scopes
        if (!sel || sel.includes(' ')) { continue; }
        if (target !== sel && !target.startsWith(sel + '.')) { continue; }
        if (typeof settings.foreground === 'string' && sel.length >= fgLen) {
          style.foreground = settings.foreground;
          fgLen = sel.length;
        }
        if (typeof settings.fontStyle === 'string' && sel.length >= fsLen) {
          style.fontStyle = settings.fontStyle;
          fsLen = sel.length;
        }
      }
    }
    if (fgLen >= 0 || fsLen >= 0) { result[target] = style; }
  }
  return result;
}
