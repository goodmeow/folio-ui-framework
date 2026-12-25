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

const SHORT_LABELS: Record<LikertSegmentKey, string> = {
  sd: 'SD',
  d: 'D',
  n: 'N',
  a: 'A',
  sa: 'SA',
}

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
          <div
            className="folio-likert-legend"
            role="group"
            aria-label="Response scale"
          >
            {SEGMENTS.map(({ key, label }) => (
              <span key={key} className="folio-likert-legend-item">
                <span
                  className={cx(
                    'folio-likert-legend-swatch',
                    `folio-likert-seg--${key}`,
                  )}
                  aria-hidden="true"
                />
                <span title={label}>{SHORT_LABELS[key]}</span>
              </span>
            ))}
          </div>
          <div className="folio-likert-bars">
            {ordered.map(({ row, index }) => {
              const values = {
                sd: safeCount(row.sd),
                d: safeCount(row.d),
                n: safeCount(row.n),
                a: safeCount(row.a),
                sa: safeCount(row.sa),
              }
              const total =
                values.sd + values.d + values.n + values.a + values.sa
              const safeTotal = total > 0 && Number.isFinite(total) ? total : 0
              const neutralWidth = safeTotal > 0 ? (values.n / safeTotal) * 100 : 0
              const sideSpace = Math.max(0, 50 - neutralWidth / 2)
              const leftTotal = values.sd + values.d
              const rightTotal = values.a + values.sa
              const leftWidth = (value: number) =>
                leftTotal > 0 ? (value / leftTotal) * sideSpace : 0
              const rightWidth = (value: number) =>
                rightTotal > 0 ? (value / rightTotal) * sideSpace : 0
              const sdWidth = leftWidth(values.sd)
              const dWidth = leftWidth(values.d)
              const aWidth = rightWidth(values.a)
              const saWidth = rightWidth(values.sa)
              const neutralLeft = 50 - neutralWidth / 2
              const layout: Record<
                LikertSegmentKey,
                { left: number; width: number }
              > = {
                sd: { left: 0, width: sdWidth },
                d: { left: sdWidth, width: dWidth },
                n: { left: neutralLeft, width: neutralWidth },
                a: {
                  left: 50 + neutralWidth / 2,
                  width: aWidth,
                },
                sa: {
                  left: 50 + neutralWidth / 2 + aWidth,
                  width: saWidth,
                },
              }
              const countSummary = SEGMENTS.map(
                ({ key }) => `${SHORT_LABELS[key]} ${values[key]}`,
              ).join(' · ')
              return (
                <div
                  key={row.id}
                  className="folio-likert-row"
                  data-row-id={row.id}
                  role="group"
                  tabIndex={0}
                  aria-label={`${row.label}: ${countSummary}`}
                >
                  <span className="folio-likert-label">{row.label}</span>
                  <div className="folio-likert-track">
                    {SEGMENTS.map(({ key, label }) => {
                      const value = values[key]
                      const { left, width } = layout[key]
                      const safeLeft = Number.isFinite(left)
                        ? clamp(left, 0, 100)
                        : 0
                      const safeWidth = Number.isFinite(width)
                        ? clamp(width, 0, 100)
                        : 0
                      const segmentLabel = `${row.label} — ${label}: ${value}`
                      return (
                        <span
                          key={`${row.id}-${key}-${index}`}
                          className={cx(
                            'folio-likert-seg',
                            `folio-likert-seg--${key}`,
                          )}
                          style={{
                            left: `${safeLeft}%`,
                            width: `${safeWidth}%`,
                          }}
                          role="img"
                          aria-label={segmentLabel}
                          title={segmentLabel}
                        />
                      )
                    })}
                  </div>
                  <span className="folio-likert-counts">{countSummary}</span>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
