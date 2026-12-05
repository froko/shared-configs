import { readFile } from 'node:fs/promises'

import { format, type Options } from './helper'

const options: Options = { uppercase: true }

export const readFormatted = async (path: string): Promise<string> =>
  format(await readFile(path, 'utf8'), options)
