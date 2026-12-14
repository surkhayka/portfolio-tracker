import { useState, type SetStateAction } from 'react'
import { api } from './api'

const keys = [
  'appearance',
  'auto-refresh',
  'columns',
  'sorting',
  'order',
  'density',
  'collapsed',
  'privacy',
  'position',
  'gain',
  'kind',
  'status',
  'from',
  'to',
]
let writes = Promise.resolve()
export function persist() {
  if (!api.isDesktop()) return
  const values = Object.fromEntries(
    keys.flatMap((k) => {
      const value = localStorage.getItem(k)
      return value == null ? [] : [[k, value]]
    }),
  )
  writes = writes
    .then(() => api.preferences(values))
    .catch(
      (error) => void window.dispatchEvent(new CustomEvent('preference-error', { detail: String(error) })),
    )
}
export async function hydrate() {
  if (!api.isDesktop()) return
  const [prefs] = await api.options()
  if (Object.keys(prefs).length) {
    for (const key of keys) {
      if (typeof prefs[key] === 'string') localStorage.setItem(key, prefs[key])
      else localStorage.removeItem(key)
    }
  } else persist()
}
export function useSaved<T>(key: string, fallback: T): [T, (next: SetStateAction<T>) => void] {
  const [value, set] = useState<T>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key) ?? 'null')
      if (Array.isArray(fallback))
        return Array.isArray(stored) &&
          stored.every((v) =>
            key === 'sorting'
              ? typeof v?.id === 'string' && typeof v.desc === 'boolean'
              : typeof v === 'string',
          )
          ? stored
          : fallback
      return stored !== null && typeof stored === typeof fallback ? stored : fallback
    } catch {
      return fallback
    }
  })
  return [
    value,
    (next) => {
      const result = typeof next === 'function' ? (next as (v: T) => T)(value) : next
      localStorage.setItem(key, JSON.stringify(result))
      set(result)
      persist()
    },
  ]
}
export const privateView = () => localStorage.getItem('privacy') === 'true'
