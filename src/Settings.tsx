import { hydrate } from './preferences'
import { useEffect, useState, type FormEvent } from 'react'
import { Clock3, DatabaseBackup, Download, Image, KeyRound, SunMoon, Upload } from 'lucide-react'
import { api, type Settings as Model, type Transfer } from './api'
import type { Appearance } from './appearance'
import { Modal, Notice } from './components'

export default function Settings({
  settings,
  update,
  transfer,
  autoRefresh,
  setAutomatic,
  companyLogos,
  setCompanyLogos,
  appearance,
  setAppearance,
}: {
  settings: Model
  update: () => Promise<void>
  transfer: (operation: Transfer) => Promise<void>
  autoRefresh: boolean
  setAutomatic: (enabled: boolean) => void
  companyLogos: boolean
  setCompanyLogos: (enabled: boolean) => void
  appearance: Appearance
  setAppearance: (preference: Appearance) => void
}) {
  const [key, setKey] = useState('')
  const [secret, setSecret] = useState('')
  const [live, setLive] = useState(false)
  const [timezone, setTimezone] = useState(settings.timezone)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [backups, setBackups] = useState<string[]>([])
  const [file, setFile] = useState('')
  const [updates, setUpdates] = useState(() => localStorage.getItem('updates') === 'on')
  useEffect(() => {
    if (api.isDesktop())
      api
        .options()
        .then(([, files]) => setBackups(files))
        .catch((e) => setError(String(e)))
  }, [])
  const [restore, setRestore] = useState(false)
  async function run(operation: () => Promise<void>, success: string) {
    setError('')
    setMessage('')
    setBusy(true)
    try {
      await operation()
      await update()
      setMessage(success)
    } catch (e) {
      setError(String(e))
    } finally {
      setBusy(false)
    }
  }
  function connect(e: FormEvent) {
    e.preventDefault()
    void run(async () => {
      await api.connect({ key, secret, live })
      setKey('')
      setSecret('')
    }, 'Alpaca is connected.')
  }
  return (
    <>
      {error && <Notice error>{error}</Notice>}
      {message && <Notice>{message}</Notice>}
      <section className="card settings-card">
        <div className="section-head">
          <div>
            <h2>
              <SunMoon size={18} />
              Appearance
            </h2>
          </div>
        </div>
        <div className="settings-body">
          <label className="inline-wrap">
            Theme
            <select
              value={appearance}
              aria-describedby="appearance-help"
              onChange={(e) => setAppearance(e.target.value as Appearance)}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </label>
          <p className="muted" id="appearance-help">
            System follows your device’s appearance.
          </p>
        </div>
      </section>
      <section className="card settings-card">
        <div className="section-head">
          <div>
            <h2>
              <KeyRound size={18} />
              Alpaca market data
            </h2>
            <p>Consolidated US prices delayed by at least 15 minutes.</p>
          </div>
          <span className={'badge ' + (settings.connected ? 'type-buy' : '')}>
            {settings.connected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
        <div className="settings-body">
          {settings.credential_error && <Notice error>{settings.credential_error}</Notice>}
          <form onSubmit={connect} className="form-grid credentials" autoComplete="off">
            <label>
              API key ID
              <input
                required
                value={key}
                onChange={(e) => setKey(e.target.value)}
                spellCheck={false}
                autoComplete="off"
              />
            </label>
            <label>
              API secret
              <input
                type="password"
                required
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                autoComplete="new-password"
              />
            </label>
            <label>
              Alpaca account
              <select value={live ? 'live' : 'paper'} onChange={(e) => setLive(e.target.value === 'live')}>
                <option value="paper">Paper</option>
                <option value="live">Live</option>
              </select>
            </label>
            <div className="actions credentials-action">
              <button className="button primary" disabled={busy}>
                {busy ? 'Working…' : settings.connected ? 'Replace credentials' : 'Validate and connect'}
              </button>
              {settings.connected && (
                <button
                  type="button"
                  className="button secondary"
                  disabled={busy}
                  onClick={() => void run(api.disconnect, 'Alpaca credentials removed.')}
                >
                  Disconnect
                </button>
              )}
            </div>
          </form>
          <label className="toggle">
            <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutomatic(e.target.checked)} />
            Refresh prices automatically while Holdings is active
          </label>
          <p className="muted">Credentials are saved in your operating system’s credential store.</p>
        </div>
      </section>
      <section className="card settings-card">
        <div className="section-head">
          <div>
            <h2>
              <Image size={18} />
              Company logos
            </h2>
          </div>
        </div>
        <div className="settings-body">
          <label className="toggle">
            <input
              type="checkbox"
              checked={companyLogos}
              aria-describedby="logo-privacy"
              onChange={(e) => setCompanyLogos(e.target.checked)}
            />
            Show company logos
          </label>
          <p className="muted" id="logo-privacy">
            Elbstream receives the tickers you view to load logos. Initials appear when a logo is unavailable.
          </p>
        </div>
      </section>
      <section className="card settings-card">
        <div className="section-head">
          <div>
            <h2>
              <Clock3 size={18} />
              Display timezone
            </h2>
            <p>Controls timestamps in the holdings details, transaction ledger, and import history.</p>
          </div>
        </div>
        <div className="settings-body">
          <form
            className="inline-wrap"
            onSubmit={(e) => {
              e.preventDefault()
              void run(() => api.timezone(timezone.trim()), 'Timezone saved.')
            }}
          >
            <input
              required
              aria-label="Display timezone"
              list="timezones"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="system"
            />
            <datalist id="timezones">
              {[
                'system',
                ...(Intl.supportedValuesOf?.('timeZone') ?? ['America/New_York', 'Asia/Hong_Kong', 'UTC']),
              ].map((zone) => (
                <option value={zone} key={zone} />
              ))}
            </datalist>
            <button className="button secondary" disabled={busy}>
              Save timezone
            </button>
          </form>
        </div>
      </section>
      <section className="card settings-card">
        <div className="section-head">
          <div>
            <h2>
              <DatabaseBackup size={18} />
              Backups and export
            </h2>
            <p>A complete backup keeps your ledger, import history, exclusions, prices, and settings.</p>
          </div>
        </div>
        <div className="settings-body">
          <div className="inline-wrap">
            <button className="button secondary" onClick={() => void transfer('backup')}>
              <Download size={15} />
              Create backup
            </button>
            <button
              className="button secondary"
              onClick={() => {
                setFile('')
                setRestore(true)
              }}
            >
              <Upload size={15} />
              Restore backup
            </button>
            <button className="button secondary" onClick={() => void transfer('export')}>
              <Download size={15} />
              Export CSV
            </button>
          </div>
          <p className="muted">
            Portfolio keeps ten local copies, saved before imports and after the first ledger change each day.
            Times are UTC.
          </p>
          {backups.length > 0 && (
            <div className="inline-wrap">
              <select aria-label="Automatic backup" value={file} onChange={(e) => setFile(e.target.value)}>
                <option value="">Choose automatic backup</option>
                {backups.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              <button className="button secondary" disabled={!file} onClick={() => setRestore(true)}>
                Recover snapshot
              </button>
            </div>
          )}
          <p className="muted">
            CSV exports included transactions in the selected view. Portfolio assignments require a full
            backup. Use a SQLite backup to recover exclusions, import history, and settings.
          </p>
        </div>
      </section>
      <section className="card settings-card">
        <div className="section-head">
          <h2>App updates</h2>
        </div>
        <div className="settings-body">
          <label className="toggle">
            <input
              type="checkbox"
              checked={updates}
              onChange={(e) => {
                setUpdates(e.target.checked)
                localStorage.setItem('updates', e.target.checked ? 'on' : 'off')
              }}
            />
            Check GitHub at launch, at most once daily
          </label>
          <div className="inline-wrap">
            <button
              className="button secondary"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                setError('')
                try {
                  const version = await api.update()
                  setMessage(version ? version + ' is available on GitHub.' : 'You have the latest version.')
                } catch (e) {
                  setError(String(e))
                } finally {
                  setBusy(false)
                }
              }}
            >
              Check now
            </button>
            <button
              className="text-button"
              onClick={() => void api.releases().catch((e) => setError(String(e)))}
            >
              View releases
            </button>
          </div>
        </div>
      </section>
      {restore && (
        <Modal
          title="Restore a backup"
          description="The selected backup will replace your current database. Portfolio saves a copy of your current database first."
          onClose={() => setRestore(false)}
        >
          <div className="dialog-actions">
            <button className="button secondary" onClick={() => setRestore(false)}>
              Cancel
            </button>
            <button
              className="button primary"
              onClick={() => {
                setRestore(false)
                if (file) {
                  void run(async () => {
                    await api.recover(file)
                    await hydrate()
                    window.location.reload()
                  }, 'Backup restored.')
                } else void transfer('restore')
              }}
            >
              {file ? 'Restore ' + file : 'Choose backup'}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
