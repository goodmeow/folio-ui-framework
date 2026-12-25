import type { KeyboardEvent } from 'react'
import { announce } from '../../utils/announce'
import { cx } from '../../utils/cx'
import { clamp } from '../chart-math'

export interface RotatedBarItem {
  id: string
  label: string
  value: number
  series?: 'a' | 'b' | 'c'
}

export interface RotatedBarsStageProps {
  items: readonly RotatedBarItem[]
  max?: number
  title?: string
  onSelect?: (item: { id: string; label: string; value: number }) => void
}

const MIN_BAR_HEIGHT = 'var(--s-4, 4px)'

export function RotatedBarsStage({
  items,
  max,
  title,
  onSelect,
}: RotatedBarsStageProps) {
  if (items.length === 0) {
    return (
      <div className="folio-rot-stage">
        <p className="folio-chart-empty">No data</p>
      </div>
    )
  }

  const resolved = items.map((item) => {
    const value = Number.isFinite(item.value) ? item.value : 0
    return {
      ...item,
      value,
      series: item.series ?? 'a',
      barValue: Math.max(value, 0),
    }
  })
  const dataMax = resolved.reduce(
    (current, item) => Math.max(current, item.barValue),
    0,
  )
  const scaleMax =
    max !== undefined && Number.isFinite(max) && max > 0
      ? max
      : max === undefined
        ? dataMax > 0
          ? dataMax
          : 1
        : 1

  const activate = (item: (typeof resolved)[number]) => {
    onSelect?.({ id: item.id, label: item.label, value: item.value })
    announce(`${item.label}: ${item.value}`)
  }

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    item: (typeof resolved)[number],
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      activate(item)
    }
  }

  return (
    <div className="folio-rot-stage">
      <div
        className="folio-rot-bars"
        role="group"
        aria-label={title ?? 'Rotated bar chart'}
      >
        {resolved.map((item) => {
          const raw = (item.barValue / scaleMax) * 100
          const heightPct = Number.isFinite(raw)
            ? clamp(raw, 0, 100)
            : 0
          const numeral = String(item.value)
          return (
            <div key={item.id} className="folio-rot-item">
              <div className="folio-rot-track">
                <button
                  type="button"
                  className={cx(
                    'folio-rot-bar',
                    `folio-rot-bar--${item.series}`,
                  )}
                  style={{
                    height: `${heightPct}%`,
                    minHeight: MIN_BAR_HEIGHT,
                  }}
                  aria-label={`${item.label}: ${item.value}`}
                  onClick={() => activate(item)}
                  onKeyDown={(event) => handleKeyDown(event, item)}
                >
                  <span className="folio-rot-numeral">{numeral}</span>
                  <span className="folio-rot-clip" aria-hidden="true">
                    <span className="folio-rot-numeral">{numeral}</span>
                  </span>
                </button>
              </div>
              <span className="folio-rot-label" aria-hidden="true">
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
