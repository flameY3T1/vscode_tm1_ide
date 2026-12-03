import type * as monacoType from 'monaco-editor';
import { tryGetVsCodeApi } from './vscodeApi';
import type { ThemeTokensAnswer, ThemeTokensRequest, TokenStyle } from './themeTokensProtocol';

/**
 * Makes the Monaco editors of a webview follow the active VS Code color theme.
 *
 * Monaco in a webview knows nothing about the VS Code theme. The editor colors
 * (background, selection, line numbers, ...) come from the `--vscode-*` CSS
 * variables VS Code sets on the root element. Token colors are not in those
 * variables, so they are requested from the extension host
 * (webviews/themeTokenColors.ts). Until the host answers, or when it cannot
 * read the theme, the built-in rules of the language apply.
 */

type Rule = monacoType.editor.ITokenThemeRule;
interface ThemePair { id: string; dark: Rule[]; light: Rule[]; scopes: Record<string, string> }

const pairs: ThemePair[] = [];
let monacoRef: typeof monacoType | undefined;
let styles: Record<string, TokenStyle> | undefined;
let stylesThemeId: string | undefined;

/** A CSS color as Monaco takes it (`#rgb` to `#rrggbbaa`); undefined for anything that is not a color. */
export function cssColorToHex(value: string): string | undefined {
  const v = value.trim();
  if (/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v)) { return v; }
  const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(v);
  if (!m) { return undefined; }
  const hex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return '#' + hex(Number(m[1])) + hex(Number(m[2])) + hex(Number(m[3]))
    + (m[4] === undefined ? '' : hex(Number(m[4]) * 255));
}

/** Token rules take 6 or 8 hex digits without `#`; Monaco throws on anything else. */
export function tokenHex(color: string | undefined): string | undefined {
  const m = /^#?([0-9a-f]{3,8})$/i.exec((color ?? '').trim());
  const h = m?.[1];
  if (!h) { return undefined; }
  if (h.length === 3 || h.length === 4) { return h.split('').map(c => c + c).join(''); }
  return h.length === 6 || h.length === 8 ? h : undefined;
}

/** Every `--vscode-a-b-c` color variable as the Monaco color id `a.b.c` (no Monaco id holds a hyphen). */
function editorColors(): Record<string, string> {
  const out: Record<string, string> = {};
  const style = document.documentElement.style;
  for (let i = 0; i < style.length; i++) {
    const name = style.item(i);
    if (!name.startsWith('--vscode-')) { continue; }
    const hex = cssColorToHex(style.getPropertyValue(name));
    if (hex) { out[name.slice('--vscode-'.length).replace(/-/g, '.')] = hex; }
  }
  return out;
}

function themeId(): string | undefined {
  return document.body.dataset.vscodeThemeId;
}

function apply(): void {
  if (!monacoRef) { return; }
  const colors = editorColors();
  // Styles of another theme (answer still on its way after a switch) are not used.
  const live = styles && stylesThemeId === themeId() ? styles : undefined;
  const foreground = tokenHex(colors['editor.foreground']);
  for (const pair of pairs) {
    for (const [variant, base] of [['dark', 'vs-dark'], ['light', 'vs']] as const) {
      let rules = pair[variant];
      if (live) {
        // The base theme colors unstyled text itself; make that the theme's foreground.
        rules = foreground ? [{ token: '', foreground }] : [];
        for (const [token, scope] of Object.entries(pair.scopes)) {
          const style = live[scope];
          if (!style) { continue; }
          const rule: Rule = { token };
          const fg = tokenHex(style.foreground);
          if (fg) { rule.foreground = fg; }
          if (style.fontStyle !== undefined) { rule.fontStyle = style.fontStyle; }
          rules.push(rule);
        }
      }
      monacoRef.editor.defineTheme(`${pair.id}-${variant}`, { base, inherit: true, rules, colors });
    }
  }
}

function request(): void {
  const scopes = [...new Set(pairs.flatMap(p => Object.values(p.scopes)))];
  tryGetVsCodeApi<ThemeTokensRequest>()?.postMessage({ type: 'tm1ThemeTokens:request', themeId: themeId(), scopes });
}

function wire(): void {
  window.addEventListener('message', (e: MessageEvent) => {
    const m = e.data as Partial<ThemeTokensAnswer> | null;
    if (m?.type !== 'tm1ThemeTokens' || !m.styles) { return; }
    // A late answer for a theme left behind must not replace the live styles.
    if (m.themeId !== themeId()) { return; }
    styles = m.styles;
    stylesThemeId = m.themeId;
    apply();
  });
  // VS Code rewrites the variables on the root element on every theme change,
  // also between two dark themes, where the body class stays the same.
  new MutationObserver(() => { apply(); request(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
}

/**
 * Defines the themes `<id>-dark` and `<id>-light` and keeps them in step with
 * the VS Code theme. `fallback` are the built-in token rules; `scopes` maps
 * each Monarch token to the TextMate scope the same text has in a file editor.
 */
export function defineVscodeThemes(
  monaco: typeof monacoType,
  id: string,
  fallback: { dark: Rule[]; light: Rule[] },
  scopes: Record<string, string>,
): void {
  const first = !monacoRef;
  monacoRef = monaco;
  // A language may be registered again (popup editors): replace, do not pile up.
  const known = pairs.findIndex(p => p.id === id);
  if (known >= 0) { pairs.splice(known, 1); }
  pairs.push({ id, ...fallback, scopes });
  if (first) { wire(); }
  apply();
  request();
}
