const likeSpecialCharacters = /[\\%_]/g

export const escapedLike = (text: string): string =>
  text.replace(likeSpecialCharacters, (character) => `\\${character}`)

export const containsPattern = (text: string): string => `%${escapedLike(text)}%`

export const startsWithPattern = (text: string): string => `${escapedLike(text)}%`

export const quoteFilterValue = (value: string | number | boolean): string =>
  `"${String(value).replace(/[\\"]/g, (character) => `\\${character}`)}"`

const operators = ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'like', 'ilike', 'is'] as const

export type FilterOperators = (typeof operators)[number]

export interface FilterCondition {
  column: string
  operator: FilterOperators
  value: string | number | boolean | null
}

const columnName = /^[a-z_][a-z0-9_]*$/

const toCondition = ({ column, operator, value }: FilterCondition): string => {
  if (!columnName.test(column)) throw new Error(`Invalid column name: ${column}`)
  if (!operators.includes(operator)) throw new Error(`Invalid filter operator: ${operator}`)
  if (operator === 'is') {
    if (value !== null && typeof value !== 'boolean') {
      throw new Error(`The is operator only takes null, true or false`)
    }
    return `${column}.is.${String(value)}`
  }
  if (value === null) throw new Error(`The ${operator} operator needs a value; use is for null`)
  return `${column}.${operator}.${quoteFilterValue(value)}`
}

export const anyOf = (conditions: readonly FilterCondition[]): string => {
  if (conditions.length === 0) throw new Error('anyOf needs at least one condition')
  return conditions.map(toCondition).join(',')
}
