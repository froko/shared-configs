# AGENTS.md

## Repository

pnpm monorepo (pnpm 12, Node 26) managed by Nx. Five packages under `packages/`,
published to npm under the `@froko` scope (except where noted):

- **`prettier-config`** - shareable Prettier config (ESM, `index.js`)
- **`eslint-config`** - shareable ESLint flat-config (ESM, `index.js`)
- **`oxfmt-config`** - shareable oxfmt config (ESM, `index.js`)
- **`oxlint-config`** - shareable oxlint config (ESM, `index.js`)
- **`renovate-config`** - shareable Renovate preset (`index.json`, **private** -
  not published to npm, consumed via GitHub reference)

There are no build steps and no TypeScript compilation. Each package ships its
source `index.js`/`index.json` directly. The `files` field in each
`package.json` whitelists the published files - add new shipped files there.

## Commands

```bash
pnpm install          # install dependencies
pnpm format           # prettier --write on the whole repo (root script)
pnpm test             # nx run-many -t test (node:test in each package)
```

### Tests

Each published package has a `test` script (`node --test test/*.test.js`) that
runs the config against fixtures in `test/fixtures/` using the real tool:

- formatters (`prettier-config`, `oxfmt-config`): format `input.*` and compare
  with `expected.*`
- linters (`eslint-config`, `oxlint-config`): expect no diagnostics for
  `valid.ts` and a specific set of rule IDs for `invalid.ts`
- `oxfmt-config` / `oxlint-config`: assert that the JSON config equals the JS
  config and run all checks against both

When changing a config, update the fixtures accordingly. Fixtures are excluded
from Prettier via `.prettierignore`. CI (`.github/workflows/test.yaml`) runs
`prettier --check` and `pnpm test`.

### Releasing

Nx Release with conventional commits (`nx.json` →
`release.version.conventionalCommits: true`). Changelog and GitHub releases are
generated automatically.

## PR conventions

PR titles must follow **Conventional Commits** - enforced by CI
(`.github/workflows/lint-pr.yaml`, `amannn/action-semantic-pull-request`). Scope
should match the package name (e.g. `eslint-config`, `oxlint-config`) when
changes are package-specific.

## Style

- Prettier config is the repo's own `packages/prettier-config/index.js` (set in
  root `package.json` via `"prettier": "./packages/prettier-config/index.js"`).
- Key rules: **no semicolons**, **single quotes**, `bracketSameLine: true`.
- Indentation (2 spaces) and line length (80) come from `.editorconfig`, not
  Prettier.
- Markdown files use `proseWrap: 'always'`.

## Dependencies

- The tool a config is for (`prettier`, `eslint`, `oxfmt`, `oxlint`) is always a
  `peerDependency` with a bounded range (`>=<tested minimum> <<next major>`) -
  never a `dependency` (causes duplicate instances). The same tool is also a
  `devDependency` with the latest version, used by the tests.
- Peers of bundled dependencies must be forwarded as `peerDependencies` (e.g.
  `typescript` for `typescript-eslint` in `eslint-config`).
- Narrowing a peer range (raising the minimum, lowering the maximum) is a
  breaking change for consumers.

## Gotchas

- `eslint-config` bundles plugins and presets it imports (`@eslint/js`,
  `typescript-eslint`, `eslint-config-prettier`, etc.) as `dependencies` so
  consumers don't install them manually.
- `eslint-config` reads `.gitignore` from `process.cwd()` on import (skipped if
  it doesn't exist), not from the location of the ESLint config file.
- `oxfmt-config` / `oxlint-config` bundle nothing. Each has dual exports: `.` →
  `index.js` (JS object) and `./json` → the raw `.oxfmtrc.json` /
  `.oxlintrc.json`. Keep both in sync when changing rules (enforced by tests).
- `renovate-config` is `"private": true` - consumers reference it via
  `github>froko/shared-configs//packages/renovate-config/index.json`, not via
  npm.
- pnpm settings live in `pnpm-workspace.yaml` (pnpm 11+ ignores the `pnpm` field
  in `package.json`). Dependencies with build scripts must be listed in
  `allowBuilds`, otherwise the install fails. Packages published less than a day
  ago are rejected (`minimumReleaseAge`) - wait instead of relaxing the policy.
- `.prettierignore` excludes `.nx/`, `CHANGELOG.md`, `pnpm-lock.yaml` and
  `packages/*/test/fixtures/`.
