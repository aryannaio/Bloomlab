import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Check the report's policy table without executing it or requiring preview artifacts.
export function assertScreenPolicies(screens) {
  const path = new URL('./screen-state-matrix.mjs', import.meta.url);
  const tree = ts.createSourceFile(
    path.pathname,
    readFileSync(path, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS,
  );
  const family = tree.statements
    .filter(ts.isVariableStatement)
    .flatMap((s) => s.declarationList.declarations)
    .find((d) => d.name.getText() === 'FAMILY')?.initializer;
  assert(family && ts.isObjectLiteralExpression(family));
  for (const name of new Set(screens.map((screen) => screen.family))) {
    const policy = family.properties.find((p) => p.name?.text === name)?.initializer;
    assert(policy && ts.isObjectLiteralExpression(policy), `Missing state policy for ${name}`);
    for (const state of ['empty', 'loading', 'error', 'completed', 'keyboard', 'touch']) {
      assert(
        policy.properties.some((p) => p.name?.text === state),
        `Missing ${name}:${state}`,
      );
    }
  }
}
