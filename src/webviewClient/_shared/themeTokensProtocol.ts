/**
 * Messages between _shared/monacoVscodeTheme.ts (webview) and
 * webviews/themeTokenColors.ts (host).
 */

export interface TokenStyle {
  foreground?: string;
  fontStyle?: string;
}

/** Webview to host: the styles of the active theme for these TextMate scopes. */
export interface ThemeTokensRequest {
  type: 'tm1ThemeTokens:request';
  /** `data-vscode-theme-id` of the webview body: the theme's settings id. */
  themeId: string | undefined;
  scopes: string[];
}

/** Host to webview; a scope the theme does not style is absent. */
export interface ThemeTokensAnswer {
  type: 'tm1ThemeTokens';
  themeId: string;
  styles: Record<string, TokenStyle>;
}
