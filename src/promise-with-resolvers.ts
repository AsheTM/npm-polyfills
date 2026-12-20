// `Promise.withResolvers` (ES2024): https://tc39.es/ecma262/#sec-promise.withResolvers
declare global {
  interface PromiseWithResolvers<T> {
    promise: Promise<T>;
    resolve: (value: T | PromiseLike<T>) => void;
    reject: (reason?: any) => void;
  }

  interface PromiseConstructor {
    /**
     * Creates a promise and returns it with its `resolve` and `reject` functions.
     *
     * @example
     * const { promise, resolve, reject } = Promise.withResolvers<number>();
     */
    withResolvers<T>(): PromiseWithResolvers<T>;
  }
}

if (typeof Promise === 'function' && typeof Promise.withResolvers !== 'function') {
  Object.defineProperty(Promise, 'withResolvers', {
    configurable: true,
    writable: true,
    value: function withResolvers<T>(this: PromiseConstructor): PromiseWithResolvers<T> {
      const C: PromiseConstructor = this;

      if (typeof C !== 'function')
        throw new TypeError('Promise.withResolvers called on a non-constructor');

      let resolve: PromiseWithResolvers<T>['resolve'] | undefined;
      let reject: PromiseWithResolvers<T>['reject'] | undefined;
      const promise: Promise<T> = new C<T>((res, rej) => {
        if (resolve !== undefined || reject !== undefined)
          throw new TypeError('Promise executor has already been invoked');

        resolve = res;
        reject = rej;
      });

      if (typeof resolve !== 'function' || typeof reject !== 'function')
        throw new TypeError('Promise resolve or reject function is not callable');

      return { promise, resolve, reject };
    },
  });
}

export {};
