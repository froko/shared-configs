import { readFile } from 'node:fs/promises'

import { type Options, format } from './helper'
import { format as fmt } from './helper'

export type Shape = { path: string }

const options: Options = { uppercase: true }

import { join } from 'node:path'

export const read = async (shape: Shape): Promise<string> =>
  fmt(format(await readFile(join(shape.path), 'utf8'), options), options)
