# @ashetm/polyfills

[![npm version](https://img.shields.io/npm/v/@ashetm/polyfills)](https://www.npmjs.com/package/@ashetm/polyfills)
[![npm downloads](https://img.shields.io/npm/dm/@ashetm/polyfills)](https://www.npmjs.com/package/@ashetm/polyfills)
[![CI](https://github.com/AsheTM/npm-polyfills/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AsheTM/npm-polyfills/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-%3E%3D3.7-3178c6?logo=typescript&logoColor=white)](#support)
[![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)
[![license](https://img.shields.io/npm/l/@ashetm/polyfills)](LICENSE)

`@ashetm/polyfills` is a small, dependency-free collection of polyfills for modern JavaScript, written in TypeScript.

- **Opt-in**: one entry point per feature. Import only what you need; the package root is not an entry point and patches nothing.
- **Native first**: a polyfill is added only when the native feature is missing. A working native API is never overwritten.
- **Spec behaviour**: same results, errors, `name`, `length` and property attributes (non-enumerable) as the native one.
- **Types included**: each polyfill ships its global TypeScript declarations, so you get them only when you import it.

## Install

You can install it with npm:

```bash
npm install @ashetm/polyfills
```

Import a polyfill once, before the code that uses it (for example in your app's entry file, or `polyfills.ts` in Angular):

```ts
import '@ashetm/polyfills/promise-with-resolvers';
```

or with CommonJS:

```js
require('@ashetm/polyfills/promise-with-resolvers');
```

## Support

| Where      | Version                                                                                               |
|------------|-------------------------------------------------------------------------------------------------------|
| Browsers   | any ES5 engine; each polyfill lists what else it needs (`Promise`, `Map`, ...)                         |
| Node       | 14 or later (`exports`)                                                                               |
| TypeScript | 3.7 or later, ESM and CommonJS projects (`module: node16` / `nodenext` included), and bundlers         |

TypeScript before 4.7 finds the declarations through `typesVersions`: nothing to configure.
The declarations merge with TypeScript's own ones when your `lib` already has the feature.

## Polyfills

| Entry point                                         | Adds                                 | Native since                                  |
|-----------------------------------------------------|--------------------------------------|-----------------------------------------------|
| [`promise-with-resolvers`](#promise-with-resolvers) | `Promise.withResolvers`              | ES2024: Chrome 119, Firefox 121, Safari 17.4, Node 22 |
| [`object-group-by`](#object-group-by)               | `Object.groupBy`, `Map.groupBy`      | ES2024: Chrome 117, Firefox 119, Safari 17.4, Node 21 |

### promise-with-resolvers

```ts
import '@ashetm/polyfills/promise-with-resolvers';

const { promise, resolve, reject } = Promise.withResolvers<number>();

setTimeout(() => resolve(42), 100);
await promise; // 42
```

- Uses `this` as the constructor: `MyPromise.withResolvers()` returns a `MyPromise`.
- Needs a native `Promise` (or a `Promise` polyfill loaded before): does nothing without one.

### object-group-by

```ts
import '@ashetm/polyfills/object-group-by';

Object.groupBy([1, 2, 3, 4], (n) => (n % 2 ? 'odd' : 'even'));
// { odd: [1, 3], even: [2, 4] } (null-prototype object)

Map.groupBy([{ id: 1 }, { id: 2 }], (item) => item.id > 1);
// Map { false => [{ id: 1 }], true => [{ id: 2 }] }
```

- Takes any iterable; the callback gets the item and its index.
- `Object.groupBy` returns an object without prototype (`Object.create(null)`); `Map.groupBy` compares keys like a `Map` (`SameValueZero`).
- `Map.groupBy` is added only where `Map` exists.
- Without `Symbol.iterator` (ES5 engines), it walks arrays and array-likes by index, and strings by UTF-16 code unit.
- The TypeScript declarations use `Iterable` and `Map`: your `lib` needs `es2015` or later.

## Development

Node 24 (see `.nvmrc`).

```bash
npm install
npm run typecheck
npm test
npm run test:dist
npm run test:compat
```

- `npm test` runs the tests (`src/*.spec.ts`, `node --test`). Each polyfill is tested with the native feature removed (the polyfill is added and follows the spec) and present (it is not overwritten).
- `npm run test:dist` builds, then runs the same tests on the built ES5 files: `dist/*.js` (ESM) and `dist/*.cjs` (CommonJS).
- `npm run test:compat` builds, then checks the declarations like a real install (`compat/`, linked as `@ashetm/polyfills`) with TypeScript 3.7, 4.0, 4.4, 5.0, 5.7, 6 and the latest (downloaded with `npx`), next to TypeScript's own `lib: esnext`, and from a CommonJS and an ESM consumer (`module: node16`) with TypeScript 4.7, 5.0, 5.7 and the latest.
- CI also loads the built files on Node 18, 20 and 22.
- A polyfill is one file, `src/<feature>.ts`, with no imports: its own entry point in `exports`, and its `.js` / `.cjs` files in `sideEffects`.

## License

[MIT](LICENSE) © DAWOUD Haitham
