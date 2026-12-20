import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { load, remove } from './testing/load.ts';

const native: PropertyDescriptor = Object.getOwnPropertyDescriptor(Promise, 'withResolvers')!;

describe('promise-with-resolvers', () => {
  describe('without the native Promise.withResolvers', () => {
    let restore: () => void;

    beforeEach(async () => {
      restore = remove(Promise, 'withResolvers');
      await load('promise-with-resolvers');
    });

    afterEach(() => restore());

    it('adds it with the native attributes, name and length', () => {
      // GIVEN / WHEN the polyfill is loaded
      const descriptor: PropertyDescriptor = Object.getOwnPropertyDescriptor(Promise, 'withResolvers')!;

      // THEN
      assert.notEqual(descriptor.value, native.value);
      assert.equal(descriptor.enumerable, false);
      assert.equal(descriptor.writable, true);
      assert.equal(descriptor.configurable, true);
      assert.equal(descriptor.value.name, 'withResolvers');
      assert.equal(descriptor.value.length, 0);
    });

    it('resolves the promise', async () => {
      // GIVEN
      const { promise, resolve } = Promise.withResolvers<number>();

      // WHEN
      resolve(42);

      // THEN
      assert.ok(promise instanceof Promise);
      assert.equal(await promise, 42);
    });

    it('rejects the promise', async () => {
      // GIVEN
      const { promise, reject } = Promise.withResolvers<number>();
      const error: Error = new Error('nope');

      // WHEN
      reject(error);

      // THEN
      await assert.rejects(promise, error);
    });

    it('uses `this` as the constructor (subclasses)', () => {
      // GIVEN
      class MyPromise<T> extends Promise<T> {}

      // WHEN
      const { promise } = Promise.withResolvers.call(MyPromise);

      // THEN
      assert.ok(promise instanceof MyPromise);
    });

    it('throws a TypeError when `this` is not a constructor', () => {
      // GIVEN
      const { withResolvers } = Promise;

      // WHEN / THEN
      assert.throws(() => withResolvers.call(undefined as never), TypeError);
      assert.throws(() => withResolvers.call({} as never), TypeError);
    });

    it('throws a TypeError when the constructor does not call its executor', () => {
      // GIVEN
      const NotAPromise = function (_executor: unknown) {} as unknown as PromiseConstructor;

      // WHEN / THEN
      assert.throws(() => Promise.withResolvers.call(NotAPromise), TypeError);
    });
  });

  describe('with the native Promise.withResolvers', () => {
    it('does not overwrite it', async () => {
      // GIVEN the native one (Node 24)
      assert.equal(typeof native.value, 'function');

      // WHEN
      await load('promise-with-resolvers');

      // THEN
      assert.equal(Promise.withResolvers, native.value);
    });
  });
});
