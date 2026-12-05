export interface Options {
  uppercase: boolean
}

export const format = (value: string, options: Options): string =>
  options.uppercase ? value.toUpperCase() : value
