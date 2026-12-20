// An ESM consumer (`module: node16`): resolves the `import` condition (`dist/*.d.ts`).
import '@ashetm/polyfills/object-group-by';
import '@ashetm/polyfills/promise-with-resolvers';

export const promise: Promise<number> = Promise.withResolvers<number>().promise;
export const groups: Map<number, string[]> = Map.groupBy(['a'], (s) => s.length);
