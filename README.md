# shared-configs

A MonoRepo with shared configurations for prettier, ESLint, oxfmt, oxlint and
renovate, plus a Vite+ project template.

| **Package**                                                                                                      | **Version**                                                             | **Downloads**                                                                                                 |
| ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 📦 [`@froko/prettier-config`](https://npmjs.com/package/@froko/prettier-config)                                  | ![](https://img.shields.io/npm/v/%40froko%2Fprettier-config/latest.svg) | [![](https://img.shields.io/npm/dw/@froko/prettier-config)](https://npmjs.com/package/@froko/prettier-config) |
| 📦 [`@froko/eslint-config`](https://npmjs.com/package/@froko/eslint-config)                                      | ![](https://img.shields.io/npm/v/%40froko%2Feslint-config/latest.svg)   | [![](https://img.shields.io/npm/dw/@froko/eslint-config)](https://npmjs.com/package/@froko/eslint-config)     |
| 📦 [`@froko/oxfmt-config`](https://npmjs.com/package/@froko/oxfmt-config)                                        | ![](https://img.shields.io/npm/v/%40froko%2Foxfmt-config/latest.svg)    | [![](https://img.shields.io/npm/dw/@froko/oxfmt-config)](https://npmjs.com/package/@froko/oxfmt-config)       |
| 📦 [`@froko/oxlint-config`](https://npmjs.com/package/@froko/oxlint-config)                                      | ![](https://img.shields.io/npm/v/%40froko%2Foxlint-config/latest.svg)   | [![](https://img.shields.io/npm/dw/@froko/oxlint-config)](https://npmjs.com/package/@froko/oxlint-config)     |
| 📦 [`@froko/create`](https://npmjs.com/package/@froko/create)                                                    | ![](https://img.shields.io/npm/v/%40froko%2Fcreate/latest.svg)          | [![](https://img.shields.io/npm/dw/@froko/create)](https://npmjs.com/package/@froko/create)                   |
| 📝 [`@froko/renovate-config`](https://github.com/froko/shared-configs/blob/main/README.md#-frokorenovate-config) | -                                                                       | -                                                                                                             |

---

## 📦 [`@froko/prettier-config`](https://www.npmjs.com/package/@froko/prettier-config)

### 📥 Installation

```bash
npm install --save-dev @froko/prettier-config prettier
yarn add --dev @froko/prettier-config prettier
pnpm install --save-dev @froko/prettier-config prettier
```

### 🔩 Usage

```js
// prettier.config.mjs
import prettierConfig from '@froko/prettier-config'

export default {
  ...prettierConfig,
}
```

```json
// package.json
{
  "prettier": "@froko/prettier-config"
}
```

### 📝 Content

```js
const config = {
  semi: false,
  singleQuote: true,
  bracketSameLine: true,
  overrides: [
    {
      files: '*.md',
      options: {
        proseWrap: 'always',
      },
    },
  ],
}

export default config
```

There are no settigs for indentation and line length. Prettier inherits those
settings from `.editorconfig`.
[Here](https://gist.github.com/froko/5a8fa7332908c459ff562127e2ea60d5) you can
find an example configuration.

---

## 📦 [`@froko/eslint-config`](https://www.npmjs.com/package/@froko/eslint-config)

### 📥 Installation

```bash
npm install --save-dev @froko/eslint-config eslint typescript
yarn add --dev @froko/eslint-config eslint typescript
pnpm install --save-dev @froko/eslint-config eslint typescript
```

### 🔩 Usage

#### Basic configuration

The default configuration includes recommended rules for JavaScript, strict and
stylistic rules for TypeScript and the SimpleImportSort plugin. Files and
directories defined in `.gitignore` are ignored automatically, if a `.gitignore`
exists in the directory ESLint is run from.

```js
// eslint.config.js
import { defaultConfigWithPrettier } from '@froko/eslint-config'
import { defineConfig } from 'eslint/config'

export default defineConfig(defaultConfigWithPrettier)
```

#### Configuration with additional plugins

As right now, the shared eslint config does not provide any other plugins. But
you can add the required plugins after the default configuration. Be aware that
the prettier plugin has to be included as last element.

```js
// eslint.config.js
import { defaultConfig, withPrettier } from '@froko/eslint-config'
import { defineConfig } from 'eslint/config'

export default defineConfig(
  defaultConfig,
  // your plugins,
  withPrettier,
)
```

### 📝 Content

```js
import { existsSync } from 'node:fs'
import path from 'node:path'

import js from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier'
import { includeIgnoreFile } from 'eslint/config'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const gitingore = path.resolve(process.cwd(), '.gitignore')

export const defaultConfig = [
  ...(existsSync(gitingore)
    ? [includeIgnoreFile(gitingore, { gitignoreResolution: true })]
    : []),
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    plugins: { js },
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      ...js.configs.recommended.rules,
    },
  },
  ...tseslint.configs.strict,
  ...tseslint.configs.stylistic,
  {
    plugins: { 'simple-import-sort': simpleImportSort },
    rules: {
      'simple-import-sort/imports': 'warn',
      'simple-import-sort/exports': 'warn',
    },
  },
]

export const withPrettier = eslintConfigPrettier

export const defaultConfigWithPrettier = [...defaultConfig, withPrettier]
```

---

## 📦 [`@froko/oxfmt-config`](https://www.npmjs.com/package/@froko/oxfmt-config)

### 📥 Installation

```bash
npm install --save-dev @froko/oxfmt-config oxfmt
yarn add --dev @froko/oxfmt-config oxfmt
pnpm install --save-dev @froko/oxfmt-config oxfmt
```

### 🔩 Usage

```ts
// oxfmt.config.ts
import config from '@froko/oxfmt-config'

export default config
```

Or with custom overrides:

```ts
// oxfmt.config.ts
import config from '@froko/oxfmt-config'
import { defineConfig } from 'oxfmt'

export default defineConfig({
  ...config,
  // your overrides
})
```

### 📝 Content

```json
{
  "semi": false,
  "singleQuote": true,
  "bracketSameLine": true,
  "printWidth": 80,
  "sortImports": {
    "order": "asc",
    "ignoreCase": true,
    "newlinesBetween": true,
    "partitionByNewline": false,
    "partitionByComment": false,
    "sortSideEffects": false
  },
  "overrides": [
    {
      "files": ["*.md"],
      "options": {
        "proseWrap": "always"
      }
    }
  ]
}
```

Indentation is inherited from `.editorconfig`.
[Here](https://gist.github.com/froko/5a8fa7332908c459ff562127e2ea60d5) you can
find an example configuration. The line length is set explicitly with
`printWidth: 80`, which takes precedence over `max_line_length` in
`.editorconfig` (the oxfmt default would be 100).

Import statements are sorted by oxfmt. The `sortImports` options are pinned
explicitly so that the resulting order does not change when oxfmt changes its
defaults. Side effect imports (e.g. `import './styles.css'`) are intentionally
not reordered, as their execution order may matter.

Sorting is only applied when oxfmt runs. To enforce it, run `oxfmt --check` in
CI. Sorting of named imports within a single import statement is covered by
[`@froko/oxlint-config`](https://www.npmjs.com/package/@froko/oxlint-config).

---

## 📦 [`@froko/oxlint-config`](https://www.npmjs.com/package/@froko/oxlint-config)

### 📥 Installation

```bash
npm install --save-dev @froko/oxlint-config oxlint
yarn add --dev @froko/oxlint-config oxlint
pnpm install --save-dev @froko/oxlint-config oxlint
```

### 🔩 Usage

#### Basic configuration

The default configuration includes the `typescript` and `import` plugins,
enables `correctness` and `suspicious` rule categories, and provides sensible
TypeScript and import rules. Browser and Node.js globals are enabled.

```ts
// oxlint.config.ts
import config from '@froko/oxlint-config'
import { defineConfig } from 'oxlint'

export default defineConfig({
  extends: [config],
})
```

#### Configuration with additional rules

You can extend the shared config with project-specific rules:

```ts
// oxlint.config.ts
import config from '@froko/oxlint-config'
import { defineConfig } from 'oxlint'

export default defineConfig({
  extends: [config],
  rules: {
    'no-console': 'warn',
  },
})
```

#### JSON configuration

```json
// .oxlintrc.json
{
  "extends": ["./node_modules/@froko/oxlint-config/.oxlintrc.json"]
}
```

### 📝 Content

```json
{
  "plugins": ["typescript", "import"],
  "env": {
    "browser": true,
    "node": true
  },
  "categories": {
    "correctness": "error",
    "suspicious": "warn"
  },
  "rules": {
    "@typescript-eslint/no-unused-vars": "warn",
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/consistent-type-definitions": ["error", "interface"],
    "@typescript-eslint/no-non-null-assertion": "warn",
    "sort-imports": [
      "warn",
      { "ignoreDeclarationSort": true, "ignoreCase": true }
    ],
    "import/first": "warn",
    "import/no-cycle": "error",
    "import/no-self-import": "error",
    "import/no-duplicates": "warn",
    "import/no-unassigned-import": "off",
    "react/react-in-jsx-scope": "off"
  },
  "ignorePatterns": ["node_modules", "dist", "build", "coverage"]
}
```

The import rules complement the import sorting of
[`@froko/oxfmt-config`](https://www.npmjs.com/package/@froko/oxfmt-config):

- `sort-imports` sorts named imports within a single import statement
  (auto-fixable with `oxlint --fix`). The order of the import statements
  themselves is left to oxfmt.
- `import/first` reports import statements placed after other code, which oxfmt
  does not move.
- `import/no-duplicates` reports multiple imports from the same module, which
  oxfmt does not merge.

To enforce these rules, run `oxlint` in CI.

---

## 📦 [`@froko/create`](https://www.npmjs.com/package/@froko/create)

Project templates for [Vite+](https://viteplus.dev).

### 🔩 Usage

```bash
vp create @froko        # pick a template
vp create @froko:app    # vanilla TypeScript app
```

Without a global `vp`: `pnpm create vite-plus @froko:app --directory my-app`

### 📝 Content

The `app` template contains:

- Vite+ setup with `vite.config.ts` using
  [`@froko/oxfmt-config`](https://www.npmjs.com/package/@froko/oxfmt-config) and
  [`@froko/oxlint-config`](https://www.npmjs.com/package/@froko/oxlint-config)
  in the `fmt` and `lint` blocks (Vite+ ignores `.oxfmtrc.json` and
  `.oxlintrc.json`)
- `.gitignore`, `.gitattributes` and `.editorconfig` from my gists
  ([.gitignore](https://gist.github.com/froko/57762122631824cbe482463fd40dc5b0),
  [.gitattributes](https://gist.github.com/froko/9f1b9e009c07776b5d9e18bfec213f1f),
  [.editorconfig](https://gist.github.com/froko/077307202c35944d4be14da9947f80fe))
- a minimal TypeScript app (`index.html`, `src/main.ts`, `tsconfig.json`)

`vp create` pins `vite-plus` and the `vite` alias to the versions of the `vp`
CLI that runs it, so the template itself contains no Vite+ versions.

### Existing or framework projects

Scaffold with the official template first, then apply the froko setup. This
works with any framework that `vp create` supports, so there are no
framework-specific templates to maintain:

```bash
vp create vite -- my-app --template react-ts
cd my-app
pnpm dlx @froko/create        # or: pnpm dlx @froko/create ../my-app --dry-run
vp install && vp check --fix
```

It does four things and is safe to run twice:

- replaces `fmt: {}` in `vite.config.ts` with `@froko/oxfmt-config`, and wraps
  the generated `lint` block in `mergeConfig(oxlintConfig, { ... })` so that
  framework plugins and rules are kept
- adds `@froko/oxfmt-config` and `@froko/oxlint-config` as devDependencies
- writes `.editorconfig` and `.gitattributes`
- merges `.gitignore`, keeping existing patterns under `# Project-specific`

It fails without changing anything if `vite.config.*` is not
`defineConfig({ ... })` with an object literal. Options: `--dry-run`,
`--install`, `--no-dotfiles`.

---

## 📝 @froko/renovate-config

> [!WARNING]  
> This package is not published to npm - it's a configuration preset!

### 🔩 Usage

```json
// renovate.json
{
  "extends": [
    "github>froko/shared-configs//packages/renovate-config/index.json"
  ]
}
```

### 📝 Content

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended"],
  "packageRules": [
    {
      "description": "Automerge non-major updates",
      "groupName": "all non-major dependencies",
      "groupSlug": "all-minor-patch",
      "matchPackageNames": ["*"],
      "matchUpdateTypes": ["minor", "patch"],
      "automerge": true,
      "schedule": ["* * 1 */3 *"]
    }
  ]
}
```
