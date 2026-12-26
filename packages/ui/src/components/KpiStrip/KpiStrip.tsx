import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../utils/cx'

export interface KpiItem {
  label: string
  value: ReactNode
  delta?: ReactNode
  note?: ReactNode
}

export interface KpiStripProps extends HTMLAttributes<HTMLDivElement> {
  items: readonly KpiItem[]
}

export const KpiStrip = forwardRef<HTMLDivElement, KpiStripProps>(function KpiStrip(
  { items, className, ...rest },
  ref,
) {
  const columns = Math.min(Math.max(items.length, 1), 4)

  return (
    <div
      ref={ref}
      {...rest}
      data-columns={columns}
      className={cx('folio-kpi-strip', className)}
    >
      {items.map((item, index) => (
        <div key={index} className="folio-kpi-cell">
          <span className="folio-kpi-value folio-num">{item.value}</span>
          <span className="folio-kpi-label">{item.label}</span>
          {item.delta != null && (
            <span className="folio-kpi-delta">{item.delta}</span>
          )}
          {item.note != null && (
            <span className="folio-kpi-note">{item.note}</span>
          )}
        </div>
      ))}
    </div>
  )
})
KpiStrip.displayName = 'FolioKpiStrip'
