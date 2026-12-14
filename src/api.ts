import { invoke, isTauri } from '@tauri-apps/api/core'

export type Kind = 'BUY' | 'SELL' | 'OPENING_BALANCE' | 'DIVIDEND' | 'SPLIT'
export type Event = {
  transaction_id: string
  timestamp: string
  type: Kind
  symbol: string
  currency: string
  quantity: string | null
  unit_price: string | null
  amount: string | null
  fees: string | null
  close_position: boolean | null
  split_ratio: string | null
  reported_pnl: string | null
  notes: string | null
}
export type Record = {
  owner?: string
  batch?: number
  gain?: string | null
  event: Event
  sequence: number
  excluded: boolean
  reconciled_quantity: string | null
  gross: string | null
}
export type Account = {
  quantity: string
  basis: string
  realized: string
  dividends: string
  incomplete: boolean
}
export type Quote = { price: string; at: string; fetched_at: string; manual: boolean }
export type Holding = Account & {
  invested?: string
  proceeds?: string
  held_since?: string
  break_even?: string | null
  first_buy?: string
  symbol: string
  average: string | null
  value: string | null
  allocation: string | null
  unrealized: string | null
  unrealized_percent: string | null
  total: string | null
  daily: string | null
  daily_percent: string | null
  has_override: boolean
  quote: Quote | null
}
export type Valuation = {
  revision: number
  holdings: Holding[]
  summary: Pick<Account, 'basis' | 'realized' | 'dividends' | 'incomplete'> & {
    value: string | null
    unrealized: string | null
    unrealized_percent: string | null
    total: string | null
    invested: string
    return_on_invested: string | null
    daily: string | null
    daily_percent: string | null
    missing: string[]
  }
}
export type Performance = {
  gain: string
  realized: string
  dividends: string
  rate: string | null
  moves: [string, string][]
  start: string
}
export type Portfolio = Valuation & {
  owners?: string[]
  scope?: string
  notes?: { [s: string]: string }
  yearly?: { [s: string]: string }
  yearTotal?: string
  transactions: Record[]
}
export type Choice = 'skip' | 'include' | 'replace'
export type ImportAction = {
  assignments?: { [n: number]: string }
  action: 'import'
  filename: string
  contents: string
  choices: { [row: number]: Choice }
  replace_opening: string[]
}
export type Action =
  | { action: 'assign'; ids: string[]; owner: string }
  | ImportAction
  | { action: 'save'; event: Event; editing: boolean; opening_average?: string }
  | { action: 'exclude'; id: string; excluded: boolean }
  | { action: 'undo'; batch: number }
export type Preview = {
  revision: number
  changed: number
  conflicts: string[]
  warnings: string[]
  opening_conflicts: string[]
  rows: {
    assignable?: boolean
    owner?: string
    row: number
    event: Event | null
    error: string | null
    status: string
    message: string | null
  }[]
  adjustments: { id: string; original: string; effective: string; confirmed: boolean }[]
  impacts: { symbol: string; before: Account; after: Account }[]
}
export type Settings = { connected: boolean; credential_error: string | null; timezone: string }
export type Batch = {
  id: number
  filename: string
  time: string
  added: number
  replaced: number
  skipped: number
  undone: boolean
}
export type Transfer = 'backup' | 'restore' | 'export' | 'guide' | 'template' | 'example'
export const api = {
  options: () => invoke<[{ [k: string]: string }, string[]]>('options'),
  preferences: (values: { [k: string]: string }) => invoke<void>('preferences', { values }),
  scope: (name: string, create: boolean) => invoke<void>('change_scope', { name, create }),
  note: (scope: string, symbol: string, body: string) => invoke<void>('note', { scope, symbol, body }),
  performance: (period: string) => invoke<Performance>('performance', { period }),
  update: () => invoke<string | null>('update_check'),
  releases: () => invoke<void>('releases'),
  recover: (file: string) => invoke<void>('recover', { file }),
  isDesktop: isTauri,
  openLogoAttribution: () => invoke<void>('open_logo_attribution'),
  portfolio: (details = false) => invoke<Portfolio>('portfolio', { details }),
  clear: () => invoke<void>('clear_preview'),
  batches: () => invoke<Batch[]>('list_batches'),
  preview: (action: Action) => invoke<Preview>('preview', { action }),
  commit: (action: Action, revision: number, confirm: string[]) =>
    invoke<void | string>('commit', { action, revision, confirm }),
  settings: () => invoke<Settings>('get_settings'),
  timezone: (timezone: string) => invoke<void>('save_timezone', { timezone }),
  connect: (credentials: { key: string; secret: string; live: boolean }) =>
    invoke<void>('connect', { credentials }),
  disconnect: () => invoke<void>('disconnect'),
  refresh: (manual: boolean) =>
    invoke<{ expected?: string; received: number; valuation: Valuation | null }>('refresh_prices', {
      manual,
    }),
  openingCost: (quantity: string, cost: string, average: boolean) =>
    invoke<string>('opening_counterpart', { quantity, cost, average }),
  override: (symbol: string, value: string | null, at: string | null) =>
    invoke<void>('set_override', { symbol, value, at }),
  transfer: (operation: Transfer) => invoke<boolean>('transfer', { operation }),
}
