// A CommonJS consumer (`module: node16`): resolves the `require` condition (`dist/*.d.cts`).
import '@ashetm/polyfills/object-group-by';
import '@ashetm/polyfills/promise-with-resolvers';

export const promise: Promise<number> = Promise.withResolvers<number>().promise;
export const groups: Map<number, string[]> = Map.groupBy(['a'], (s) => s.length);
