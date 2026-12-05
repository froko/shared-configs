import path from 'node:path'

import React from 'react'
import type { Options } from 'zod'

import { parent } from '../parent'
import { z, a, M } from './local'

export interface Props {
  name: string
  options?: Options
}

export const render = (props: Props) =>
  React.createElement('div', {
    title: props.name,
    'data-path': path.join(parent, z, a, M),
  })
