// Checks the published global declarations like a real install (`@ashetm/polyfills` is linked to the package root).
// Only TypeScript 3.7 syntax here.
import '@ashetm/polyfills/object-group-by';
import '@ashetm/polyfills/promise-with-resolvers';

const resolvers: PromiseWithResolvers<number> = Promise.withResolvers<number>();
resolvers.resolve(1);
resolvers.reject(new Error());
export const promise: Promise<number> = resolvers.promise;

const byParity: Partial<Record<'odd' | 'even', number[]>> = Object.groupBy([1, 2, 3], (n: number) => (n % 2 ? 'odd' : 'even'));
const byLength: Map<number, string[]> = Map.groupBy(['a', 'bc'], (s: string) => s.length);
export const groups = [byParity, byLength];
