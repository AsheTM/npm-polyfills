// Runs the tests against the built files: `dist/*.js` (ESM), then `dist/*.cjs` (CommonJS).
// `TEST_TARGET` is read by `src/testing/load.ts`; set here so it works on Windows too.
import { spawnSync } from 'node:child_process';

for (const target of ['js', 'cjs']) {
  console.log(`Tests on dist/*.${target}`);
  const { status } = spawnSync(process.execPath, ['--test', 'src/**/*.spec.ts'], {
    env: { ...process.env, TEST_TARGET: target },
    stdio: 'inherit',
  });
  if (status !== 0) process.exit(status ?? 1);
}
