// A ESM consumer (`module: node16`): resolves the `import` condition (`dist/*.d.ts`).
import '@ashetm/polyfills/promise-with-resolvers';

export const promise: Promise<number> = Promise.withResolvers<number>().promise;
