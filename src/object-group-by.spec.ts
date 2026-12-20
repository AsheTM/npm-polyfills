import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { load, remove } from './testing/load.ts';

const natives: { target: object; name: string; native: PropertyDescriptor }[] = [
  { target: Object, name: 'Object.groupBy', native: Object.getOwnPropertyDescriptor(Object, 'groupBy')! },
  { target: Map, name: 'Map.groupBy', native: Object.getOwnPropertyDescriptor(Map, 'groupBy')! },
];

// Yields 1, 2, 3 and records whether `return()` was called
const iterable: () => Iterable<number> & { closed: boolean } = () => {
  const result = {
    closed: false,
    [Symbol.iterator]: () => {
      let n: number = 0;
      return {
        next: (): IteratorResult<number> => (n < 3 ? { done: false, value: ++n } : { done: true, value: undefined }),
        return: (): IteratorResult<number> => {
          result.closed = true;
          return { done: true, value: undefined };
        },
      };
    },
  };
  return result;
};

describe('object-group-by', () => {
  describe('without the native Object.groupBy and Map.groupBy', () => {
    let restore: (() => void)[];

    beforeEach(async () => {
      restore = [remove(Object, 'groupBy'), remove(Map, 'groupBy')];
      await load('object-group-by');
    });

    afterEach(() => restore.forEach((fn) => fn()));

    for (const { target, name, native } of natives) {
      describe(name, () => {
        const groupBy = (items: unknown, keySelector: unknown): unknown => (target as { groupBy: Function }).groupBy(items, keySelector);

        it('is added with the native attributes, name and length', () => {
          // GIVEN / WHEN the polyfill is loaded
          const descriptor: PropertyDescriptor = Object.getOwnPropertyDescriptor(target, 'groupBy')!;

          // THEN
          assert.notEqual(descriptor.value, native.value);
          assert.equal(descriptor.enumerable, native.enumerable);
          assert.equal(descriptor.writable, native.writable);
          assert.equal(descriptor.configurable, native.configurable);
          assert.equal(descriptor.value.name, native.value.name);
          assert.equal(descriptor.value.length, native.value.length);
        });

        it('passes the item and its index to the key selector', () => {
          // GIVEN
          const calls: unknown[][] = [];

          // WHEN
          groupBy(['a', 'b'], (...args: unknown[]) => calls.push(args));

          // THEN
          assert.deepEqual(calls, [['a', 0], ['b', 1]]);
        });

        it('throws a TypeError for null, undefined, a non-iterable or a key selector that is not a function', () => {
          assert.throws(() => groupBy(null, () => 0), TypeError);
          assert.throws(() => groupBy(undefined, () => 0), TypeError);
          assert.throws(() => groupBy({ length: 1, 0: 'a' }, () => 0), TypeError);
          assert.throws(() => groupBy([1], 'key'), TypeError);
        });

        it('closes the iterator when the key selector throws', () => {
          // GIVEN
          const items = iterable();
          const error: Error = new Error('nope');

          // WHEN / THEN
          assert.throws(() => groupBy(items, () => { throw error; }), error);
          assert.equal(items.closed, true);
        });

        it('groups any iterable, and an empty one to an empty result', () => {
          // GIVEN
          const toObject = (groups: unknown): object => (groups instanceof Map ? Object.fromEntries(groups) : { ...(groups as object) });

          // WHEN / THEN
          assert.deepEqual(toObject(groupBy(new Set([1, 2]), () => 'k')), { k: [1, 2] });
          assert.deepEqual(toObject(groupBy([], () => 'k')), {});
        });
      });
    }

    describe('Object.groupBy', () => {
      it('groups by key in a null-prototype object, in order', () => {
        // WHEN
        const groups = Object.groupBy([1, 2, 3, 4, 5], (n) => (n % 2 ? 'odd' : 'even'));

        // THEN
        assert.equal(Object.getPrototypeOf(groups), null);
        assert.deepEqual(Object.keys(groups), ['odd', 'even']);
        assert.deepEqual({ ...groups }, { odd: [1, 3, 5], even: [2, 4] });
      });

      it('turns keys into property keys, symbols kept', () => {
        // GIVEN
        const symbol: unique symbol = Symbol('s');

        // WHEN
        const groups = Object.groupBy<PropertyKey, number>([1, 2, 3, 4], (n) => [1, '1', symbol, '__proto__'][n - 1]!);

        // THEN
        assert.deepEqual(groups['1'], [1, 2]);
        assert.deepEqual(groups[symbol], [3]);
        assert.deepEqual(Object.getOwnPropertyDescriptor(groups, '__proto__')!.value, [4]);
      });

      it('groups the characters of a string by code point', () => {
        assert.deepEqual({ ...Object.groupBy('a😀', () => 'k') }, { k: ['a', '😀'] });
      });
    });

    describe('Map.groupBy', () => {
      it('groups by SameValueZero key, in order, -0 as +0', () => {
        // GIVEN
        const key: object = {};

        // WHEN
        const groups = Map.groupBy<unknown, number>([1, 2, 3, 4, 5], (n) => [key, NaN, -0, 0, NaN][n - 1]);

        // THEN
        assert.ok(groups instanceof Map);
        assert.deepEqual([...groups], [[key, [1]], [NaN, [2, 5]], [0, [3, 4]]]);
        assert.ok(Object.is([...groups.keys()][2], 0));
      });
    });
  });

  describe('without Symbol (ES5 engines)', () => {
    it('groups array-likes by index', async () => {
      // GIVEN
      const restore: (() => void)[] = [remove(Object, 'groupBy'), remove(Map, 'groupBy')];
      await load('object-group-by');
      const restoreSymbol: () => void = remove(globalThis, 'Symbol');

      // WHEN
      let groups: Partial<Record<string, string[]>>;
      try {
        groups = Object.groupBy({ length: 3, 0: 'a', 1: 'b', 2: 'a' } as unknown as Iterable<string>, (s) => s);
      } finally {
        restoreSymbol();
        restore.forEach((fn) => fn());
      }

      // THEN
      assert.deepEqual({ ...groups }, { a: ['a', 'a'], b: ['b'] });
    });
  });

  describe('with the native Object.groupBy and Map.groupBy', () => {
    it('does not overwrite them', async () => {
      // GIVEN the native ones (Node 24)
      assert.equal(typeof natives[0]!.native.value, 'function');
      assert.equal(typeof natives[1]!.native.value, 'function');

      // WHEN
      await load('object-group-by');

      // THEN
      assert.equal(Object.groupBy, natives[0]!.native.value);
      assert.equal(Map.groupBy, natives[1]!.native.value);
    });
  });
});
