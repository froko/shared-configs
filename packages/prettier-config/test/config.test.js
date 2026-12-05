import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import * as prettier from 'prettier'

const fixture = (name) =>
  fileURLToPath(new URL(`fixtures/${name}`, import.meta.url))
const configFile = fileURLToPath(new URL('../index.js', import.meta.url))

const format = async (filepath) => {
  const options = await prettier.resolveConfig(filepath, {
    config: configFile,
    editorconfig: true,
  })
  return prettier.format(readFileSync(filepath, 'utf8'), {
    ...options,
    filepath,
  })
}

for (const ext of ['ts', 'md']) {
  test(`formats ${ext} files`, async () => {
    assert.equal(
      await format(fixture(`input.${ext}`)),
      readFileSync(fixture(`expected.${ext}`), 'utf8'),
    )
  })
}
