// Checks the published global declarations like a real install (`@ashetm/polyfills` is linked to the package root).
// Only TypeScript 3.7 syntax here.
import '@ashetm/polyfills/promise-with-resolvers';

const resolvers: PromiseWithResolvers<number> = Promise.withResolvers<number>();
resolvers.resolve(1);
resolvers.reject(new Error());
export const promise: Promise<number> = resolvers.promise;
