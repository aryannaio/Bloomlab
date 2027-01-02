// Static UI copy only. Course sources, imported data and learner text are handled at display time.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const dash = /\u2014|\\u2014/i;
for (const directory of ['apps/web/src', 'packages/design-system/src']) {
  for (const name of readdirSync(join(root, directory), { recursive: true })) {
    if (!/\.tsx?$/.test(name) || /\.(test|spec)\./.test(name)) continue;
    const path = join(directory, name);
    const source = readFileSync(join(root, path), 'utf8');
    if (!dash.test(source)) continue;
    const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
    function visit(node) {
      if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node) || ts.isJsxText(node)) {
        const parent = node.parent;
        // Matchers that remove old punctuation aren't displayed.
        if (
          ts.isCallExpression(parent) &&
          parent.arguments[0] === node &&
          /\.(includes|replace|replaceAll)$/.test(parent.expression.getText(file))
        )
          return;
        if (
          ts.isBinaryExpression(parent) &&
          parent.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken
        )
          return;
        if (dash.test(node.text) || dash.test(node.getText(file))) {
          const { line } = file.getLineAndCharacterOfPosition(node.getStart(file));
          console.error(path + ':' + (line + 1) + ' Replace the em dash in interface copy.');
          process.exitCode = 1;
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(file);
  }
}
