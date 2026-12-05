import { format, type Options } from './helper'
import { readFile } from 'node:fs/promises'

export type Shape = { path: string }

const options: Options = { uppercase: true }

export const read = async (shape: Shape): Promise<string> =>
  format(await readFile(shape.path, 'utf8'), options)
