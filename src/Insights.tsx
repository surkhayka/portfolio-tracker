import { useEffect, useState } from 'react'
import { api, type Portfolio, type Performance } from './api'
import { date, money, percent, tone } from './format'
import { Notice } from './components'

export function Insights({ data, timezone }: { data: Portfolio; timezone: string }) {
  const [period, setPeriod] = useState('All')
  const [result, setResult] = useState<Performance>()
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    setResult(undefined)
    setError('')
    if (period === 'All' || period === '1D' || period === 'Dividends') return
    let active = true
    api
      .performance(period)
      .then((p) => {
        if (active) setResult(p)
      })
      .catch((e) => {
        if (active) setError(String(e))
      })
    return () => {
      active = false
    }
  }, [period, data.holdings, retry])
  const summary = data.summary
  return (
    <section className="card insight">
      <div className="inline-wrap">
        <strong>Performance</strong>
        {['All', '1D', '1W', '1M', '3M', 'YTD', '1Y', 'Dividends'].map((p) => (
          <button key={p} aria-pressed={p === period} onClick={() => setPeriod(p)}>
            {p}
          </button>
        ))}
      </div>
      {period === 'Dividends' ? (
        <div className="insight-body">
          <strong>Dividend income · net of fees</strong>
          <table>
            <thead>
              <tr>
                <th>Symbol</th>
                <th>This year · New York</th>
                <th>All recorded</th>
              </tr>
            </thead>
            <tbody>
              {data.holdings
                .filter((h) => Number(h.dividends) || data.yearly?.[h.symbol])
                .map((h) => (
                  <tr key={h.symbol}>
                    <td>{h.symbol}</td>
                    <td>{money(data.yearly?.[h.symbol] ?? '0')}</td>
                    <td>{money(h.dividends)}</td>
                  </tr>
                ))}
              <tr>
                <td>Total</td>
                <td>{money(data.yearTotal)}</td>
                <td>{money(summary.dividends)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : period === '1D' ? (
        <p className="insight-body">
          Daily move{' '}
          <strong className={tone(summary.daily)}>
            {money(summary.daily, true)} ({percent(summary.daily_percent, true)})
          </strong>{' '}
          · Current shares compared with the previous regular close. Intraday trades are not reflected.
        </p>
      ) : (
        period !== 'All' &&
        (error ? (
          <Notice>
            {error}{' '}
            <button className="text-button" onClick={() => setRetry((n) => n + 1)}>
              Retry
            </button>
          </Notice>
        ) : result ? (
          <div className="insight-body">
            <div className="inline-wrap">
              <strong className={tone(result.gain)}>
                {money(result.gain, true)} · {percent(result.rate, true)}
              </strong>
              <span>Realized {money(result.realized, true)}</span>
              <span>Dividends {money(result.dividends, true)}</span>
              {result.moves.length > 0 &&
                [result.moves[0], ...(result.moves.length > 1 ? [result.moves.at(-1)!] : [])].map(
                  ([symbol, value], i) => (
                    <span key={symbol}>
                      {i ? 'Lowest' : 'Highest'} contribution · {symbol}{' '}
                      <b className={tone(value)}>{money(value, true)}</b>
                    </span>
                  ),
                )}
            </div>
            <p className="muted">
              Since {date(result.start, timezone)} · Latest available prices · Modified Dietz return weights
              each purchase and payout by time remaining.
            </p>
          </div>
        ) : (
          <p role="status">Loading historical closes…</p>
        ))
      )}
    </section>
  )
}
