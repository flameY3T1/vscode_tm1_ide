import * as vscode from 'vscode';
import { customRules, parseJsonc, resolveTokenStyles, type TextMateRule } from './themeTokenColorsPure';
import type { ThemeTokensAnswer, ThemeTokensRequest } from '../webviewClient/_shared/themeTokensProtocol';
import { postTo, type WebviewTarget } from './typedPost';

/** `tokenColors` of a theme file, with the files it includes first. */
async function readThemeRules(uri: vscode.Uri, depth: number): Promise<TextMateRule[]> {
  if (depth > 5) { return []; }
  const text = new TextDecoder().decode(await vscode.workspace.fs.readFile(uri));
  const json = parseJsonc(text) as { include?: unknown; tokenColors?: unknown };
  const base = typeof json.include === 'string'
    ? await readThemeRules(vscode.Uri.joinPath(uri, '..', json.include), depth + 1)
    : [];
  // shortcut: `tokenColors` as a path to a .tmTheme file is not read, upgrade when such a theme matters
  return Array.isArray(json.tokenColors) ? [...base, ...(json.tokenColors as TextMateRule[])] : base;
}

/** Rules of the theme with this settings id (`id ?? label`); empty when no extension here contributes it. */
async function loadThemeRules(themeId: string): Promise<TextMateRule[]> {
  for (const ext of vscode.extensions.all) {
    const themes = ext.packageJSON?.contributes?.themes as { id?: string; label?: string; path?: string }[] | undefined;
    const theme = Array.isArray(themes) ? themes.find(t => (t.id ?? t.label) === themeId) : undefined;
    // shortcut: a settings change shows on the next theme change or panel open, upgrade when someone tweaks colors live
    if (theme?.path) {
      const own = await readThemeRules(vscode.Uri.joinPath(ext.extensionUri, theme.path), 0);
      return [...own, ...customRules(vscode.workspace.getConfiguration('editor').get('tokenColorCustomizations'), themeId)];
    }
  }
  return [];
}

/**
 * Answers the `tm1ThemeTokens:request` of webviewClient/_shared/monacoVscodeTheme.ts
 * with the active theme's style for each requested TextMate scope; true when
 * `msg` was that request. Call it first in the message handler of every panel
 * that shows a Monaco editor. No answer when the theme cannot be read: the
 * webview then keeps its built-in colors.
 */
export function answerThemeTokens(webview: WebviewTarget, msg: unknown): boolean {
  // Untyped runtime input: every field is checked before use.
  const m = msg as Partial<Record<keyof ThemeTokensRequest, unknown>> | null;
  if (m?.type !== ('tm1ThemeTokens:request' satisfies ThemeTokensRequest['type'])) { return false; }
  const scopes = (Array.isArray(m.scopes) ? m.scopes : []).filter((s): s is string => typeof s === 'string').slice(0, 200);
  // Without the id the webview could not match the answer to its theme.
  if (typeof m.themeId !== 'string' || !m.themeId) { return true; }
  const themeId = m.themeId;
  void (async () => {
    try {
      const rules = await loadThemeRules(themeId);
      if (rules.length === 0) { return; }
      await postTo<ThemeTokensAnswer>(webview, { type: 'tm1ThemeTokens', themeId, styles: resolveTokenStyles(rules, scopes) });
    } catch {
      // Unreadable theme file or a panel closed meanwhile: built-in colors stay.
    }
  })();
  return true;
}
