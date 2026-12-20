import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const pkg: { exports: Record<string, unknown>; sideEffects: string[] } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const polyfills: string[] = readdirSync(new URL('.', import.meta.url))
  .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'))
  .map((file) => file.slice(0, -3))
  .sort();

describe('package.json', () => {
  it('has one entry point per polyfill, and no package root', () => {
    assert.deepEqual(Object.keys(pkg.exports).sort(), [...polyfills.map((name) => `./${name}`), './package.json'].sort());
  });

  it('lists the ESM and CommonJS file of each polyfill in sideEffects', () => {
    assert.deepEqual([...pkg.sideEffects].sort(), polyfills.flatMap((name) => [`./dist/${name}.cjs`, `./dist/${name}.js`]).sort());
  });
});
