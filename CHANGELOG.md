# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - Unreleased

### Added

- First release: opt-in polyfills, one entry point each, patched only when the native feature is missing. ES5 code, ESM and CommonJS, global TypeScript declarations for TypeScript 3.7 or later, no runtime dependencies ([#1](https://github.com/AsheTM/npm-polyfills/issues/1)).
- `@ashetm/polyfills/promise-with-resolvers`: `Promise.withResolvers` ([#2](https://github.com/AsheTM/npm-polyfills/issues/2)).
- `@ashetm/polyfills/object-group-by`: `Object.groupBy` and `Map.groupBy` ([#3](https://github.com/AsheTM/npm-polyfills/issues/3)).

