// Guard for the theme colors of webview Monaco editors (source scan).
//
// A Monaco editor in a webview asks the host for the active theme's token
// colors (`tm1ThemeTokens:request`, webviewClient/_shared/monacoVscodeTheme.ts).
// `WebviewPanelHost` answers for its panels; a panel built by hand must call
// `answerThemeTokens` in its own message handler. Without the answer nothing
// breaks: the editor silently keeps the built-in Dark+ colors, which only a
// click with another theme shows. This scan finds the panel module of every
// shell that loads Monaco and requires one of the two.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'fs';
import * as path from 'path';

const ROOT = path.resolve(__dirname, '..', '..');
const SRC = path.join(ROOT, 'src');
const read = (rel: string) => readFileSync(path.join(ROOT, rel), 'utf8');

/** Host sources: neither tests nor webview bundles. */
function hostFiles(): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (/^(test|test-integration|webviewClient)$/.test(path.relative(SRC, full))) { continue; }
        walk(full);
      } else if (e.isFile() && full.endsWith('.ts')) {
        out.push(path.relative(ROOT, full).split(path.sep).join('/'));
      }
    }
  };
  walk(SRC);
  return out;
}

/** A shell loads Monaco when it names the vendor bundle or takes the shared URIs. */
const LOADS_MONACO = /monaco-vendor\.js|\bmonacoEditorUris\(/;
/** Defines `monacoEditorUris`, builds no shell itself. */
const URI_HELPER = 'src/webviews/monacoEditorChrome.ts';
const ANSWERS = /\bnew WebviewPanelHost\b|\banswerThemeTokens\(/;

const FILES = hostFiles();
const SHELLS = FILES.filter(f => f !== URI_HELPER && LOADS_MONACO.test(read(f)));

/** The modules that open a panel with this shell: the shell itself, or whoever imports it. */
function panelModules(shell: string): string[] {
  if (ANSWERS.test(read(shell))) { return [shell]; }
  const name = path.basename(shell, '.ts');
  const imports = new RegExp(`from '[./][^']*/${name}'`);
  return FILES.filter(f => imports.test(read(f)));
}

describe('Monaco panels answer the theme token request', () => {
  it('finds the Monaco shells', () => {
    // Proof of sharpness: an empty list would pass everything below.
    expect(SHELLS).toContain('src/commands/processEditor/processEditorMonacoWebview.ts');
    expect(SHELLS).toContain('src/commands/cubeViewer/cubeViewerWebview.ts');
    expect(SHELLS.length).toBeGreaterThanOrEqual(7);
  });

  it('every Monaco shell has a panel module', () => {
    const orphans = SHELLS.filter(s => panelModules(s).length === 0);
    expect(orphans, `No module imports this shell, the scan cannot check it:\n${orphans.join('\n')}`).toEqual([]);
  });

  it('every such panel module uses WebviewPanelHost or calls answerThemeTokens', () => {
    const silent = SHELLS.flatMap(panelModules).filter(f => !ANSWERS.test(read(f)));
    expect(
      silent,
      'This panel shows a Monaco editor but never answers `tm1ThemeTokens:request`.\n'
      + 'Open it through `WebviewPanelHost`, or put\n'
      + '`if (answerThemeTokens(panel.webview, msg)) { return; }` first in its message handler:\n'
      + silent.join('\n'),
    ).toEqual([]);
  });

  it('the host itself answers', () => {
    expect(read('src/webviews/webviewPanelHost.ts')).toMatch(/\banswerThemeTokens\(webview, msg\)/);
  });
});
