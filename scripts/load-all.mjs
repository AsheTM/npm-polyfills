// Loads every built polyfill with `require` and `import` (CI: older Node versions, where the tests can't run from TypeScript).
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const dist = new URL('../dist/', import.meta.url);

for (const file of readdirSync(dist)) {
  if (file.endsWith('.cjs')) require(new URL(file, dist).pathname);
  if (file.endsWith('.js')) await import(new URL(file, dist).href);
}
console.log(`Loaded ${readdirSync(dist).filter((f) => /\.c?js$/.test(f)).length} files on Node ${process.version}`);
