import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import config from '../index.js'

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url))
const oxfmt = path('../node_modules/.bin/oxfmt')

const format = (configFile, filepath) =>
  execFileSync(oxfmt, ['-c', configFile, '--stdin-filepath', filepath], {
    input: readFileSync(filepath),
    encoding: 'utf8',
    shell: process.platform === 'win32',
  })

test('JSON config matches JS config', () => {
  const { $schema, ...json } = JSON.parse(
    readFileSync(path('../.oxfmtrc.json'), 'utf8'),
  )
  assert.deepEqual(json, config)
})

for (const configFile of ['../index.js', '../.oxfmtrc.json']) {
  for (const ext of ['ts', 'md']) {
    test(`formats ${ext} files with ${configFile.slice(3)}`, () => {
      assert.equal(
        format(path(configFile), path(`fixtures/input.${ext}`)),
        readFileSync(path(`fixtures/expected.${ext}`), 'utf8'),
      )
    })
  }
}
