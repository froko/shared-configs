# 📦 [`@froko/create`](https://www.npmjs.com/package/@froko/create)

![](https://img.shields.io/npm/v/%40froko%2Fcreate/latest.svg)
[![](https://img.shields.io/npm/dw/@froko/create)](https://npmjs.com/package/@froko/create)

Project templates for [Vite+](https://viteplus.dev).

## 🔩 Usage

```bash
vp create @froko        # pick a template
vp create @froko:app    # vanilla TypeScript app
```

Without a global `vp`:

```bash
pnpm create vite-plus @froko:app --directory my-app
```

## 📝 Templates

### `app`

- Vite+ setup with `vite.config.ts` using
  [`@froko/oxfmt-config`](https://www.npmjs.com/package/@froko/oxfmt-config) and
  [`@froko/oxlint-config`](https://www.npmjs.com/package/@froko/oxlint-config)
  in the `fmt` and `lint` blocks
- `.gitignore`, `.gitattributes` and `.editorconfig`
- a minimal TypeScript app (`index.html`, `src/main.ts`, `tsconfig.json`)

`vp create` pins `vite-plus` and the `vite` alias to the versions of the `vp`
CLI that runs it.

## 🧩 Existing or framework projects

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

## 🔄 Maintenance

The dotfiles are vendored copies of
[.gitignore](https://gist.github.com/froko/57762122631824cbe482463fd40dc5b0),
[.gitattributes](https://gist.github.com/froko/9f1b9e009c07776b5d9e18bfec213f1f)
and
[.editorconfig](https://gist.github.com/froko/077307202c35944d4be14da9947f80fe).
Refresh them from the gists with:

```bash
pnpm --filter @froko/create sync
```
