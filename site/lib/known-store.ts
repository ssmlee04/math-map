import { useSyncExternalStore } from 'react'

const KEY = 'mathmap.known.v1'
const NONE: ReadonlySet<string> = new Set()

function readRaw(storage: Pick<Storage, 'getItem'> | undefined): string | null {
  try {
    return storage?.getItem(KEY) ?? null
  } catch {
    return null
  }
}

function parse(raw: string | null): Set<string> {
  try {
    const value: unknown = JSON.parse(raw ?? '[]')
    if (Array.isArray(value) && value.every((name) => typeof name === 'string')) return new Set(value)
  } catch {
    // Corrupt: nothing is known.
  }
  return new Set()
}

export function readKnown(storage: Pick<Storage, 'getItem'> | undefined): Set<string> {
  return parse(readRaw(storage))
}

export function writeKnown(storage: Pick<Storage, 'setItem'> | undefined, known: ReadonlySet<string>): void {
  try {
    storage?.setItem(KEY, JSON.stringify([...known]))
  } catch {
    // Full or blocked: the mark is not kept.
  }
}

/**
 * `known` with a change the reader made. This is also where names that no page has any more are
 * dropped: merely reading leaves them, since another tab or an older deployment may know them.
 */
export function changeKnown(
  known: ReadonlySet<string>,
  { add = [], remove = [] }: { add?: string[]; remove?: string[] },
  pageNames: string[],
): Set<string> {
  const next = new Set([...known, ...add].filter((name) => pageNames.includes(name)))
  for (const name of remove) next.delete(name)
  return next
}

// Some browsers throw on merely asking for localStorage when the reader has blocked it.
function browserStorage(): Storage | undefined {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Fired for changes made in other tabs only.
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

// useSyncExternalStore needs the same object back for as long as nothing has changed.
let cachedRaw: string | null = null
let cached = NONE

function snapshot(): ReadonlySet<string> {
  const raw = readRaw(browserStorage())
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cached = parse(raw)
  }
  return cached
}

/** The pages the reader has marked. Empty on the server and while hydrating. */
export function useKnown() {
  const known = useSyncExternalStore(subscribe, snapshot, () => NONE)

  function change(edit: { add?: string[]; remove?: string[] }, pageNames: string[]) {
    const storage = browserStorage()
    writeKnown(storage, changeKnown(readKnown(storage), edit, pageNames))
    listeners.forEach((listener) => listener())
  }

  return {
    known,
    mark: (names: string[], pageNames: string[]) => change({ add: names }, pageNames),
    unmark: (names: string[], pageNames: string[]) => change({ remove: names }, pageNames),
  }
}

const never = () => () => {}

/** False on the server and while hydrating, so that controls appear only where they can work. */
export function useHydrated(): boolean {
  return useSyncExternalStore(never, () => true, () => false)
}
