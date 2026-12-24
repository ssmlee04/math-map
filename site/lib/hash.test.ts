import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { hashLeanSources } from './hash'

let dir: string

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'mathmap-hash-'))
  writeFileSync(join(dir, 'A.lean'), 'def a := 1')
})

afterEach(() => rmSync(dir, { recursive: true, force: true }))

test("hash changes when a file's content changes", () => {
  const before = hashLeanSources(dir)
  writeFileSync(join(dir, 'A.lean'), 'def a := 2')
  expect(hashLeanSources(dir)).not.toBe(before)
})

test('hash changes when a file is renamed', () => {
  const before = hashLeanSources(dir)
  renameSync(join(dir, 'A.lean'), join(dir, 'B.lean'))
  expect(hashLeanSources(dir)).not.toBe(before)
})

test.each(['lean-toolchain', 'lakefile.toml', 'lake-manifest.json'])('hash changes when %s changes', (name) => {
  writeFileSync(join(dir, name), 'old')
  const before = hashLeanSources(dir)
  writeFileSync(join(dir, name), 'new')
  expect(hashLeanSources(dir)).not.toBe(before)
})

test('ignores .lake', () => {
  const before = hashLeanSources(dir)
  mkdirSync(join(dir, '.lake'))
  writeFileSync(join(dir, '.lake', 'C.lean'), 'def c := 3')
  expect(hashLeanSources(dir)).toBe(before)
})
