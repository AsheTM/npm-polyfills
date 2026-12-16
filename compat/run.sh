#!/bin/sh
# Type-checks `compat/` against the built package with old and new TypeScript versions.
# `@ashetm/polyfills` is linked to the package root, so `typesVersions` and `exports` are used like in a real install.
# The global declarations must merge with TypeScript's own `lib` where it already has the feature (`lib: esnext`).
# TypeScript 6+ removed `moduleResolution: node`, so it uses `bundler`.
set -e

cd "$(dirname "$0")"
mkdir -p node_modules/@ashetm
ln -sfn ../../.. node_modules/@ashetm/polyfills

check() {
  echo "TypeScript $1 ($2)"
  npx -y -p "typescript@$1" tsc -p "$2"
}

# `typesVersions` (no `exports` before TypeScript 4.7)
for version in 3.7 4.0 4.4 5.0; do
  check "$version" tsconfig.json
done

# Next to TypeScript's own declarations (`lib: esnext`)
for version in 5.7 latest; do
  check "$version" tsconfig.esnext.json
done

for version in 6 latest; do
  check "$version" tsconfig.bundler.json
done

# CommonJS and ESM consumers (`module: node16`): `exports` conditions
for version in 4.7 5.0 5.7 latest; do
  check "$version" tsconfig.node16.json
done

# A runtime `require` / `import` of each entry point doesn't fail; the package root is not an entry point
node -e "
const pkg = require('@ashetm/polyfills/package.json');
for (const entry of Object.keys(pkg.exports)) if (entry !== './package.json') require('@ashetm/polyfills/' + entry.slice(2));
try { require('@ashetm/polyfills'); process.exit(1); } catch (error) { if (error.code !== 'ERR_PACKAGE_PATH_NOT_EXPORTED') throw error; }
"
echo "Runtime require / import"
