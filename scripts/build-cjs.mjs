// Writes the CommonJS flavour of each polyfill next to the ESM one (`exports` → `require`):
// `dist/*.cjs` (the ES5 script in strict mode, like the ESM one, without `export {}`) and `dist/*.d.cts` (a copy of the `.d.ts`).
// Polyfills import nothing, so no path needs rewriting.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));

for (const file of readdirSync(dist)) {
  const source = readFileSync(join(dist, file), 'utf8');
  if (file.endsWith('.d.ts')) {
    writeFileSync(join(dist, file.replace(/\.d\.ts$/, '.d.cts')), source);
  } else if (file.endsWith('.js')) {
    writeFileSync(join(dist, file.replace(/\.js$/, '.cjs')), "'use strict';\n" + source.replace(/^export \{\};\r?\n?/m, ''));
  }
}
