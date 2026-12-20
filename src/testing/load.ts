import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require: NodeJS.Require = createRequire(import.meta.url);
let count: number = 0;

// Runs a polyfill again, as a fresh module: `src/<name>.ts`, or `dist/<name>.js` / `dist/<name>.cjs` (`TEST_TARGET`)
export const load: (name: string) => Promise<void> = async (name) => {
  const target: string = process.env['TEST_TARGET'] ?? 'ts';

  if (target === 'cjs') {
    const path: string = fileURLToPath(new URL(`../../dist/${name}.cjs`, import.meta.url));
    delete require.cache[path];
    require(path);
    return;
  }

  const url: URL = new URL(target === 'js' ? `../../dist/${name}.js` : `../${name}.ts`, import.meta.url);
  url.search = String(++count);
  await import(url.href);
};

// Removes a property (a native API) for one test; call the returned function to put it back
export const remove: (target: object, key: PropertyKey) => () => void = (target, key) => {
  const original: PropertyDescriptor | undefined = Object.getOwnPropertyDescriptor(target, key);

  delete (target as Record<PropertyKey, unknown>)[key];

  return () => {
    delete (target as Record<PropertyKey, unknown>)[key];
    if (original) Object.defineProperty(target, key, original);
  };
};
