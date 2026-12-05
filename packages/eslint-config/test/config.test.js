import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { ESLint } from 'eslint'

import { defaultConfigWithPrettier } from '../index.js'

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url))
const configUrl = new URL('../index.js', import.meta.url).href

const eslint = new ESLint({
  cwd: path('../../../'),
  overrideConfigFile: true,
  overrideConfig: defaultConfigWithPrettier,
})

const lint = async (file) => {
  const filePath = path(`fixtures/${file}`)
  const [result] = await eslint.lintText(readFileSync(filePath, 'utf8'), {
    filePath,
  })
  return result.messages.map(({ ruleId }) => ruleId)
}

test('loads without a .gitignore in the working directory', () => {
  const { status, stderr } = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', `await import(${JSON.stringify(configUrl)})`],
    { cwd: mkdtempSync(join(tmpdir(), 'eslint-config-')), encoding: 'utf8' },
  )
  assert.equal(status, 0, stderr)
})

test('reports nothing for valid code', async () => {
  assert.deepEqual(await lint('valid.ts'), [])
  assert.deepEqual(await lint('helper.ts'), [])
})

test('reports import and TypeScript issues', async () => {
  assert.deepEqual((await lint('invalid.ts')).sort(), [
    '@typescript-eslint/consistent-type-definitions',
    'simple-import-sort/imports',
  ])
})
