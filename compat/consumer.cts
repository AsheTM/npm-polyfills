// A CommonJS consumer (`module: node16`): resolves the `require` condition (`dist/*.d.cts`).
import '@ashetm/polyfills/promise-with-resolvers';

export const promise: Promise<number> = Promise.withResolvers<number>().promise;
