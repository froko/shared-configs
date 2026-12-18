# AGENTS.md

## Repository

pnpm monorepo (pnpm 12, Node 26) managed by Nx. Six packages under `packages/`,
published to npm under the `@froko` scope (except where noted):

- **`prettier-config`** - shareable Prettier config (ESM, `index.js`)
- **`eslint-config`** - shareable ESLint flat-config (ESM, `index.js`)
- **`oxfmt-config`** - shareable oxfmt config (ESM, `index.js`)
- **`oxlint-config`** - shareable oxlint config (ESM, `index.js`)
- **`create`** - Vite+ project templates (`vp create @froko:app`), shipped as
  `templates/` with a `createConfig.templates` manifest in `package.json`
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
- `create`: assert that each template has its dotfiles and wires up the oxfmt
  and oxlint configs, and that they survive `npm pack`
- `oxfmt-config` / `oxlint-config`: assert that the JSON config equals the JS
  config and run all checks against both

When changing a config, update the fixtures accordingly. Fixtures are excluded
from Prettier via `.prettierignore`. CI (`.github/workflows/test.yaml`) runs
`prettier --check` and `pnpm test`.

### Releasing

Nx Release with conventional commits (`nx.json` →
`release.version.conventionalCommits: true`). Changelog and GitHub releases are
generated automatically.

Releases run from the manual `Release` workflow
(`.github/workflows/release.yaml`, `workflow_dispatch`, `main` only): checks and
tests, then `nx release --yes` (version bump for all packages as one fixed
group, changelog, release commit, tag, push, GitHub release, publish). Use the
`dry-run` input to preview, and `publish-only` to retry a failed publish.

- `tools/release/version-actions.js` (`release.version.versionActions` in
  `nx.json`) extends the Nx JS version actions: when `@froko/create` is
  versioned, it also pins `@froko/oxfmt-config` and `@froko/oxlint-config` in
  `packages/create/templates/app/package.json` to the new version (all packages
  are one fixed group), so the release commit and the published template stay in
  sync. A `create` test fails if the pins differ from the package versions.
- Pushing to `main` uses a GitHub App token (`BOT_CLIENT_ID` and
  `BOT_PRIVATE_KEY` secrets, `actions/create-github-app-token`). The `main`
  ruleset requires pull requests, so the app must be in the ruleset's bypass
  list and installed on this repository; `GITHUB_TOKEN` cannot bypass it.
- npm authentication is trusted publishing (OIDC), no npm token. Every package
  needs a trusted publisher for repository `froko/shared-configs` and workflow
  `release.yaml`. A new package must be published manually once first, because
  npm only allows configuring trusted publishing for existing packages.
- Don't add `registry-url` to `actions/setup-node` in the release workflow. It
  writes a static `_authToken`, which makes `pnpm publish` skip OIDC.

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
- `create` templates are copied as-is by `vp create` (no template engine). Only
  `_gitignore` is renamed to `.gitignore`; `.gitattributes` and `.editorconfig`
  ship as real dotfiles. Vite+ ignores `.oxfmtrc.json` / `.oxlintrc.json`, so
  the template's `vite.config.ts` spreads the JS configs into `fmt` / `lint`.
- `create` templates must not contain Vite+ versions: `vite-plus` and the `vite`
  alias use `latest`, and `vp create` pins them to the running CLI's versions
  (and writes the pnpm catalog). Don't add a `pnpm-workspace.yaml`.
- `create` also ships an overlay CLI (`bin/index.js`, logic in `src/apply.js`)
  that patches `vite.config.ts` of a project scaffolded by another template. It
  relies on the shape `vp create` writes (`fmt: {}` and a `lint` block inside
  `defineConfig({ ... })`). Verify against real scaffolds after Vite+ updates
  with `pnpm --filter @froko/create test:integration` (needs network and a
  global `vp`; skipped in the normal `test` run).
- The dotfiles in `packages/create/templates/*` are vendored copies of the
  gists. Update them with `pnpm --filter @froko/create sync`, never by hand.
- `renovate-config` is `"private": true` - consumers reference it via
  `github>froko/shared-configs//packages/renovate-config/index.json`, not via
  npm.
- pnpm settings live in `pnpm-workspace.yaml` (pnpm 11+ ignores the `pnpm` field
  in `package.json`). Dependencies with build scripts must be listed in
  `allowBuilds`, otherwise the install fails. Packages published less than a day
  ago are rejected (`minimumReleaseAge`) - wait instead of relaxing the policy.
- `.prettierignore` excludes `.nx/`, `CHANGELOG.md`, `pnpm-lock.yaml` and
  `packages/*/test/fixtures/`.
