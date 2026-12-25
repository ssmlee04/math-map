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

/** False if the marks could not be kept: storage is full or blocked. */
export function writeKnown(storage: Pick<Storage, 'setItem'> | undefined, known: ReadonlySet<string>): boolean {
  try {
    if (!storage) return false
    storage.setItem(KEY, JSON.stringify([...known]))
    return true
  } catch {
    return false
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

/**
 * The marks as kept in `storage`. When a write fails they are held in memory instead, so that a
 * mark still takes effect until the page is closed or reloaded.
 */
export function createStore(storage: Pick<Storage, 'getItem' | 'setItem'> | undefined) {
  let unsaved: string | undefined
  // useSyncExternalStore needs the same object back for as long as nothing has changed.
  let cachedRaw: string | null = null
  let cached = NONE

  function read(): ReadonlySet<string> {
    const raw = unsaved ?? readRaw(storage)
    if (raw !== cachedRaw) {
      cachedRaw = raw
      cached = parse(raw)
    }
    return cached
  }

  function change(edit: { add?: string[]; remove?: string[] }, pageNames: string[]) {
    const next = changeKnown(read(), edit, pageNames)
    unsaved = writeKnown(storage, next) ? undefined : JSON.stringify([...next])
  }

  return { read, change }
}

// Some browsers throw on merely asking for localStorage when the reader has blocked it.
function browserStorage(): Storage | undefined {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

// Made on first use, in the browser.
let store: ReturnType<typeof createStore> | undefined
const browserStore = () => (store ??= createStore(browserStorage()))

const snapshot = () => browserStore().read()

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

/** The pages the reader has marked. Empty on the server and while hydrating. */
export function useKnown() {
  const known = useSyncExternalStore(subscribe, snapshot, () => NONE)

  function change(edit: { add?: string[]; remove?: string[] }, pageNames: string[]) {
    browserStore().change(edit, pageNames)
    listeners.forEach((listener) => listener())
  }

  return {
    known,
    mark: (names: string[], pageNames: string[]) => change({ add: names }, pageNames),
    unmark: (names: string[], pageNames: string[]) => change({ remove: names }, pageNames),
  }
}

const never = () => () => {}

/**
 * False on the server and while hydrating, so that controls appear only once there is JavaScript to
 * act on them. Where the browser will not keep marks, they work but last only for the visit.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(never, () => true, () => false)
}
