# 📦 [`@froko/oxlint-config`](https://www.npmjs.com/package/@froko/oxlint-config)

![](https://img.shields.io/npm/v/%40froko%2Foxlint-config/latest.svg)
[![](https://img.shields.io/npm/dw/@froko/oxlint-config)](https://npmjs.com/package/@froko/oxlint-config)

## 📥 Installation

```bash
npm install --save-dev @froko/oxlint-config oxlint
yarn add --dev @froko/oxlint-config oxlint
pnpm install --save-dev @froko/oxlint-config oxlint
```

## 🔩 Usage

### Basic configuration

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

### Configuration with additional rules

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

### JSON configuration

```json
// .oxlintrc.json
{
  "extends": ["./node_modules/@froko/oxlint-config/.oxlintrc.json"]
}
```

## 📝 Content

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

`react/react-in-jsx-scope` is turned off because the `suspicious` category
enables it, and it only applies to the classic JSX runtime. Oxlint ignores the
setting when the `react` plugin is not enabled.
