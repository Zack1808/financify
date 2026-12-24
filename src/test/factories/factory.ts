type Defaults<T> = (sequence: number) => T

export interface Factory<T> {
  build: (overrides?: Partial<T>) => T
  buildList: (count: number, overrides?: Partial<T>) => T[]
}

const factories: { reset: () => void }[] = []

export const createFactory = <T extends object>(defaults: Defaults<T>): Factory<T> => {
  let sequence = 0
  factories.push({
    reset: () => {
      sequence = 0
    },
  })

  const build = (overrides: Partial<T> = {}): T => {
    sequence += 1
    return { ...defaults(sequence), ...overrides }
  }

  return {
    build,
    buildList: (count, overrides) => Array.from({ length: count }, () => build(overrides)),
  }
}

export const resetFactories = () => {
  for (const factory of factories) factory.reset()
}

export const testUuid = (kind: number, n: number) =>
  `00000000-0000-4000-8${String(kind).padStart(3, '0')}-${String(n).padStart(12, '0')}`
