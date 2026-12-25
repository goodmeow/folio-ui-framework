import { useState } from 'react'
import { announce } from '../../utils/announce'
import { cx } from '../../utils/cx'
import { clamp } from '../chart-math'

export interface LikertRow {
  id: string
  label: string
  sd: number
  d: number
  n: number
  a: number
  sa: number
}

export interface LikertBarsProps {
  rows: readonly LikertRow[]
  title?: string
}

type LikertSort = 'original' | 'by-agreement'
type LikertSegmentKey = 'sd' | 'd' | 'n' | 'a' | 'sa'

const SEGMENTS: readonly { key: LikertSegmentKey; label: string }[] = [
  { key: 'sd', label: 'Strongly disagree' },
  { key: 'd', label: 'Disagree' },
  { key: 'n', label: 'Neutral' },
  { key: 'a', label: 'Agree' },
  { key: 'sa', label: 'Strongly agree' },
]

function finite(value: number): number {
  return Number.isFinite(value) ? value : 0
}

function safeCount(value: number): number {
  return Math.max(finite(value), 0)
}

function agreementFor(row: LikertRow): number {
  return finite(row.a) + finite(row.sa) - (finite(row.sd) + finite(row.d))
}

export function LikertBars({ rows, title }: LikertBarsProps) {
  const [sort, setSort] = useState<LikertSort>('original')
  const indexed = rows.map((row, index) => ({
    row,
    index,
    agreement: agreementFor(row),
  }))
  const ordered =
    sort === 'original'
      ? indexed
      : [...indexed].sort((a, b) => {
          const diff = b.agreement - a.agreement
          if (diff === 0 || Number.isNaN(diff)) return a.index - b.index
          return diff
        })

  const chooseSort = (next: LikertSort) => {
    setSort(next)
    announce(
      next === 'original' ? 'Sorted in original order' : 'Sorted by agreement',
    )
  }

  return (
    <div
      className="folio-likert-chart"
      role="group"
      aria-label={title ?? 'Likert bars'}
    >
      {rows.length === 0 ? (
        <p className="folio-chart-empty">No data</p>
      ) : (
        <>
          <div
            className="folio-seg-group folio-likert-sort"
            role="group"
            aria-label="Sort responses"
          >
            <button
              type="button"
              className="folio-seg-btn"
              aria-pressed={sort === 'original'}
              onClick={() => chooseSort('original')}
            >
              Original
            </button>
            <button
              type="button"
              className="folio-seg-btn"
              aria-pressed={sort === 'by-agreement'}
              onClick={() => chooseSort('by-agreement')}
            >
              By agreement
            </button>
          </div>
          <div className="folio-likert-bars">
            {ordered.map(({ row, index }) => {
              const values = SEGMENTS.map(({ key }) => ({
                key,
                value: safeCount(row[key]),
              }))
              const total = values.reduce(
                (sum, segment) => sum + segment.value,
                0,
              )
              return (
                <div
                  key={row.id}
                  className="folio-likert-row"
                  data-row-id={row.id}
                >
                  <span className="folio-likert-label">{row.label}</span>
                  <div className="folio-likert-track">
                    {SEGMENTS.map(({ key, label }, segmentIndex) => {
                      const value = values[segmentIndex].value
                      const raw =
                        total > 0 && Number.isFinite(total)
                          ? (value / total) * 100
                          : 0
                      const width = Number.isFinite(raw)
                        ? clamp(raw, 0, 100)
                        : 0
                      const segmentLabel = `${row.label} — ${label}: ${value}`
                      return (
                        <span
                          key={`${row.id}-${key}-${index}`}
                          className={cx(
                            'folio-likert-seg',
                            `folio-likert-seg--${key}`,
                          )}
                          style={{ width: `${width}%` }}
                          role="img"
                          aria-label={segmentLabel}
                          title={segmentLabel}
                        />
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
