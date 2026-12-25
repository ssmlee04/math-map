import { expect, test } from 'vitest'
import { changeKnown, createStore, readKnown, writeKnown } from './known-store'

function memory(initial?: string) {
  const values = new Map<string, string>()
  if (initial !== undefined) values.set('mathmap.known.v1', initial)
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  }
}

test('reads an empty set when storage is undefined', () => {
  expect(readKnown(undefined)).toEqual(new Set())
})

test('reads an empty set when getItem throws', () => {
  const storage = {
    getItem: (): string | null => {
      throw new Error('SecurityError')
    },
  }
  expect(readKnown(storage)).toEqual(new Set())
})

test('reads an empty set for corrupt JSON', () => {
  expect(readKnown(memory('not json'))).toEqual(new Set())
})

test('reads an empty set for JSON that is not an array of strings', () => {
  for (const value of ['{"a":1}', '"Upper"', '42', 'null', '["a",1]']) {
    expect(readKnown(memory(value))).toEqual(new Set())
  }
})

test('round-trips a set', () => {
  const storage = memory()
  writeKnown(storage, new Set(['IsSup', 'IsUpperBound']))
  expect(JSON.parse(storage.values.get('mathmap.known.v1')!)).toEqual(['IsSup', 'IsUpperBound'])
  expect(readKnown(storage)).toEqual(new Set(['IsSup', 'IsUpperBound']))
})

test('swallows a write failure', () => {
  const storage = {
    setItem: () => {
      throw new Error('QuotaExceededError')
    },
  }
  expect(() => writeKnown(storage, new Set(['IsSup']))).not.toThrow()
  expect(() => writeKnown(undefined, new Set(['IsSup']))).not.toThrow()
})

test('changing a mark adds and removes names, and drops names that no page has', () => {
  const before = new Set(['a', 'b', 'gone'])
  const next = changeKnown(before, { add: ['c'], remove: ['a'] }, ['a', 'b', 'c'])
  expect(next).toEqual(new Set(['b', 'c']))
  expect(before).toEqual(new Set(['a', 'b', 'gone']))
})

const PAGES = ['a', 'b', 'c']
const full = () => {
  throw new Error('QuotaExceededError')
}

test('a store keeps a mark for the session when the write fails', () => {
  const storage = { getItem: () => '["a"]', setItem: full }
  const store = createStore(storage)
  store.change({ add: ['b'] }, PAGES)
  expect(store.read()).toEqual(new Set(['a', 'b']))
  store.change({ add: ['c'], remove: ['a'] }, PAGES)
  expect(store.read()).toEqual(new Set(['b', 'c']))
})

test('a store works with no storage at all', () => {
  const store = createStore(undefined)
  expect(store.read()).toEqual(new Set())
  store.change({ add: ['a'] }, PAGES)
  expect(store.read()).toEqual(new Set(['a']))
})

test('a store goes back to storage once a write succeeds', () => {
  const storage = memory()
  const write = storage.setItem
  storage.setItem = full
  const store = createStore(storage)
  store.change({ add: ['a'] }, PAGES)
  storage.setItem = write
  store.change({ add: ['b'] }, PAGES)
  expect(readKnown(storage)).toEqual(new Set(['a', 'b']))
  // As from another tab.
  storage.values.set('mathmap.known.v1', '["c"]')
  expect(store.read()).toEqual(new Set(['c']))
})

test('a store gives the same set back while nothing has changed', () => {
  const store = createStore(memory('["a"]'))
  expect(store.read()).toBe(store.read())
})
