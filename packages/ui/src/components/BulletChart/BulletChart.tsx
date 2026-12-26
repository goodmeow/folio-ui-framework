import { forwardRef, type HTMLAttributes } from 'react'
import { cx } from '../../utils/cx'
import { clamp } from '../../charts/chart-math'

export interface BulletRange {
  to: number
  tone?: 'low' | 'mid' | 'high'
}

export interface BulletItem {
  id: string
  label: string
  value: number
  target?: number
  max?: number
  ranges?: readonly BulletRange[]
}

export interface BulletChartProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  items: readonly BulletItem[]
  title?: string
  format?: (value: number) => string
}

function finite(value: number | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

export const BulletChart = forwardRef<HTMLDivElement, BulletChartProps>(
  function BulletChart(
    { items, title, format = String, className, ...rest },
    ref,
  ) {
    if (items.length === 0) {
      return (
        <div
          ref={ref}
          {...rest}
          className={cx('folio-bullet-chart', className)}
        >
          <p className="folio-chart-empty">No data</p>
        </div>
      )
    }

    return (
      <div
        ref={ref}
        {...rest}
        role="group"
        aria-label={title ?? 'Bullet chart'}
        className={cx('folio-bullet-chart', className)}
      >
        {items.map((item) => {
          const value = finite(item.value) ?? 0
          const target = finite(item.target)
          const ranges = (item.ranges ?? [])
            .filter((range) => Number.isFinite(range.to) && range.to > 0)
            .slice()
            .sort((a, b) => a.to - b.to)
          const dataMax = Math.max(
            value,
            target ?? 0,
            ranges[ranges.length - 1]?.to ?? 0,
          )
          const scaleMax =
            finite(item.max) && (item.max as number) > 0
              ? (item.max as number)
              : dataMax > 0
                ? dataMax
                : 1
          const pct = (raw: number) => clamp((raw / scaleMax) * 100, 0, 100)
          const valuePct = pct(value)
          const targetPct = target !== null ? pct(target) : null
          let rangeFrom = 0
          const bands = ranges.map((range) => {
            const left = pct(rangeFrom)
            const right = pct(range.to)
            rangeFrom = range.to
            return {
              key: range.to,
              tone: range.tone ?? 'mid',
              left,
              width: Math.max(0, right - left),
            }
          })
          const name = `${item.label}: ${format(value)}${
            target !== null ? `, target ${format(target)}` : ''
          }`

          return (
            <div
              key={item.id}
              role="img"
              aria-label={name}
              className="folio-bullet-row"
            >
              <div className="folio-bullet-head">
                <span className="folio-bullet-label">{item.label}</span>
                <span className="folio-bullet-value folio-num">
                  {format(value)}
                  {target !== null ? (
                    <span className="folio-bullet-target-text">
                      {' '}
                      / target {format(target)}
                    </span>
                  ) : null}
                </span>
              </div>
              <div className="folio-bullet-track" aria-hidden="true">
                {bands.map((band) => (
                  <span
                    key={band.key}
                    className={cx(
                      'folio-bullet-range',
                      `folio-bullet-range--${band.tone}`,
                    )}
                    style={{ left: `${band.left}%`, width: `${band.width}%` }}
                  />
                ))}
                <span
                  className="folio-bullet-fill"
                  style={{ width: `${valuePct}%` }}
                />
                {targetPct !== null ? (
                  <span
                    className="folio-bullet-target"
                    style={{ left: `${targetPct}%` }}
                  />
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    )
  },
)
BulletChart.displayName = 'FolioBulletChart'
