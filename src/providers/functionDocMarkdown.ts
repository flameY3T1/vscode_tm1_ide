import * as vscode from 'vscode';

/** Hover/completion documentation of a TI or rules function: deprecation note, description, IBM docs link. */
export function buildFunctionDoc(description: string | undefined, docUrl: string | undefined, deprecated: boolean): vscode.MarkdownString {
  const md = new vscode.MarkdownString();
  md.isTrusted = false;
  md.supportHtml = false;
  if (deprecated) {
    md.appendMarkdown('⚠️ _Deprecated in TM1 / PA v12._\n\n');
  }
  if (description) {
    md.appendMarkdown(description + '\n\n');
  }
  if (docUrl) {
    md.appendMarkdown(`[IBM Docs](${docUrl})`);
  }
  return md;
}
