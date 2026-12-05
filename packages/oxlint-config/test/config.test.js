import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import config from '../index.js'

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url))
const oxlint = path('../node_modules/.bin/oxlint')

const lint = (configFile, ...files) => {
  const { stdout } = spawnSync(
    oxlint,
    ['-c', configFile, '-f', 'json', ...files],
    { encoding: 'utf8', shell: process.platform === 'win32' },
  )
  return JSON.parse(stdout).diagnostics.map(({ code }) => code)
}

test('JSON config matches JS config', () => {
  const { $schema, ...json } = JSON.parse(
    readFileSync(path('../.oxlintrc.json'), 'utf8'),
  )
  assert.deepEqual(json, config)
})

for (const configFile of ['../index.js', '../.oxlintrc.json']) {
  const name = configFile.slice(3)

  test(`reports nothing for valid code with ${name}`, () => {
    assert.deepEqual(
      lint(
        path(configFile),
        path('fixtures/valid.ts'),
        path('fixtures/helper.ts'),
      ),
      [],
    )
  })

  test(`reports import and TypeScript issues with ${name}`, () => {
    assert.deepEqual(
      lint(path(configFile), path('fixtures/invalid.ts')).sort(),
      [
        'eslint(sort-imports)',
        'import(first)',
        'import(no-duplicates)',
        'typescript(consistent-type-definitions)',
      ],
    )
  })
}
