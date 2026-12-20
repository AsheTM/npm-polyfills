// `Object.groupBy` and `Map.groupBy` (ES2024): https://tc39.es/ecma262/#sec-object.groupby
declare global {
  interface ObjectConstructor {
    /**
     * Groups the items of an iterable by the key the callback returns, in a null-prototype object.
     *
     * @example
     * Object.groupBy([1, 2, 3], (n) => (n % 2 ? 'odd' : 'even')); // { odd: [1, 3], even: [2] }
     */
    groupBy<K extends PropertyKey, T>(items: Iterable<T>, keySelector: (item: T, index: number) => K): Partial<Record<K, T[]>>;
  }

  interface MapConstructor {
    /**
     * Groups the items of an iterable by the key the callback returns, in a `Map` (`SameValueZero` keys).
     *
     * @example
     * Map.groupBy([1, 2, 3], (n) => n % 2); // Map { 1 => [1, 3], 0 => [2] }
     */
    groupBy<K, T>(items: Iterable<T>, keySelector: (item: T, index: number) => K): Map<K, T[]>;
  }
}

type KeySelector = (item: unknown, index: number) => unknown;

const hasOwn: (o: object, key: PropertyKey) => boolean = (o, key) => Object.prototype.hasOwnProperty.call(o, key);

// Spec GroupBy: calls `add(key, item)` for each item, closes the iterator if the callback or `add` throws
const group: (items: unknown, keySelector: KeySelector, add: (key: unknown, item: unknown) => void) => void = (items, keySelector, add) => {
  if (items === null || items === undefined)
    throw new TypeError('groupBy called on null or undefined');

  if (typeof keySelector !== 'function')
    throw new TypeError('groupBy: the key selector is not a function');

  // shortcut: no `Symbol.iterator` (ES5 engines): walks array-likes by index, strings by UTF-16 code unit
  if (typeof Symbol !== 'function' || typeof Symbol.iterator !== 'symbol') {
    const list: ArrayLike<unknown> = Object(items);

    for (let k: number = 0; k < list.length; k++)
      add(keySelector(list[k], k), list[k]);

    return;
  }

  const method: unknown = (items as { [Symbol.iterator]?: unknown })[Symbol.iterator];

  if (typeof method !== 'function')
    throw new TypeError('groupBy: the items are not iterable');

  const iterator: Iterator<unknown> = method.call(items);

  for (let k: number = 0; ; k++) {
    const step: IteratorResult<unknown> = iterator.next();

    if (step.done)
      return;

    try {
      add(keySelector(step.value, k), step.value);
    } catch (error) {
      if (typeof iterator.return === 'function') {
        try {
          iterator.return();
        } catch (_) {
          // the first error wins
        }
      }

      throw error;
    }
  }
};

if (typeof Object.groupBy !== 'function') {
  Object.defineProperty(Object, 'groupBy', {
    configurable: true,
    writable: true,
    value: function groupBy(items: unknown, keySelector: KeySelector): Record<PropertyKey, unknown[]> {
      const groups: Record<PropertyKey, unknown[]> = Object.create(null);

      group(items, keySelector, (key, item) => {
        // shortcut: ToPropertyKey as String(), except for an object whose toString / valueOf returns a symbol
        const property: PropertyKey = typeof key === 'symbol' ? key : String(key);

        if (hasOwn(groups, property))
          groups[property]!.push(item);
        else
          groups[property] = [item];
      });

      return groups;
    },
  });
}

if (typeof Map === 'function' && typeof Map.groupBy !== 'function') {
  Object.defineProperty(Map, 'groupBy', {
    configurable: true,
    writable: true,
    value: function groupBy(items: unknown, keySelector: KeySelector): Map<unknown, unknown[]> {
      const groups: Map<unknown, unknown[]> = new Map();

      group(items, keySelector, (key, item) => {
        const k: unknown = key === 0 ? 0 : key; // -0 → +0
        const list: unknown[] | undefined = groups.get(k);

        if (list)
          list.push(item);
        else
          groups.set(k, [item]);
      });

      return groups;
    },
  });
}

export {};
