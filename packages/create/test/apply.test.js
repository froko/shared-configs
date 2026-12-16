import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  addDevDependencies,
  mergeGitignore,
  patchViteConfig,
  UnsupportedConfigError,
} from '../src/apply.js'

const fixture = (name) =>
  readFileSync(
    fileURLToPath(new URL(`fixtures/apply/${name}.ts`, import.meta.url)),
    'utf8',
  )

for (const name of ['react', 'vue', 'lit']) {
  test(`${name}: replaces fmt and merges lint`, () => {
    const input = fixture(name)
    const { source, changes } = patchViteConfig(input)

    assert.equal(changes.length, 2)
    assert.match(source, /^import oxlintConfig from '@froko\/oxlint-config'/m)
    assert.match(source, /^import oxfmtConfig from '@froko\/oxfmt-config'/m)
    assert.match(source, /fmt: \{ \.\.\.oxfmtConfig \}/)
    assert.match(source, /lint: mergeConfig\(oxlintConfig, \{/)
    assert.match(
      source,
      /import \{ defineConfig, (lazyPlugins, )?mergeConfig \} from "vite-plus"/,
    )

    const original = input.match(/lint: (\{[\s\S]*?\n {2}\}),\n/)?.[1] ?? ''
    assert.ok(
      original && source.includes(original),
      'keeps the original lint block',
    )
  })

  test(`${name}: is idempotent`, () => {
    const once = patchViteConfig(fixture(name)).source
    const twice = patchViteConfig(once)

    assert.equal(twice.source, once)
    assert.deepEqual(twice.changes, [])
  })
}

test('adds missing fmt and lint keys', () => {
  const { source } = patchViteConfig(fixture('bare'))

  assert.match(source, /defineConfig\(\{\n {2}lint: \{ \.\.\.oxlintConfig \},/)
  assert.match(source, /fmt: \{ \.\.\.oxfmtConfig \},/)
  assert.match(source, /server: \{ port: 3000 \}/)
})

test('ignores keys inside comments and nested objects', () => {
  const { source } = patchViteConfig(fixture('bare'))

  assert.match(source, /\/\/ fmt: \{ not: 'real' \}/)
  assert.equal(source.match(/oxfmtConfig \}/g)?.length, 1)
})

test('rejects config callbacks without changing anything', () => {
  assert.throws(
    () => patchViteConfig(fixture('callback')),
    UnsupportedConfigError,
  )
})

test('gitignore: keeps project-specific patterns once', () => {
  const ours = '# Dependencies\nnode_modules/\ndist/\n'
  const merged = mergeGitignore('node_modules\ndist\n*.local\n*.local\n', ours)

  assert.equal(merged, `${ours}\n# Project-specific\n*.local\n`)
})

test('gitignore: unchanged when nothing is project-specific', () => {
  const ours = 'node_modules/\n'
  assert.equal(mergeGitignore('node_modules\n', ours), ours)
})

test('devDependencies: adds missing, keeps existing, sorts', () => {
  const { packageJson, added } = addDevDependencies(
    { devDependencies: { zod: '^4.0.0', '@froko/oxfmt-config': '^2.0.0' } },
    { '@froko/oxfmt-config': '^3.3.0', '@froko/oxlint-config': '^3.3.0' },
  )

  assert.deepEqual(added, ['@froko/oxlint-config'])
  assert.deepEqual(Object.keys(packageJson.devDependencies), [
    '@froko/oxfmt-config',
    '@froko/oxlint-config',
    'zod',
  ])
  assert.equal(packageJson.devDependencies['@froko/oxfmt-config'], '^2.0.0')
})
