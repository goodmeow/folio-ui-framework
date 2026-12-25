import { useState, type KeyboardEvent } from 'react'
import { announce } from '../../utils/announce'
import { useChartWidth } from '../useChartWidth'

export interface UnitMatrixItem {
  id: string
  label: string
  value: number
  group?: string
}

export interface UnitMatrixProps {
  items: readonly UnitMatrixItem[]
  groups?: readonly string[]
  title?: string
  valueFormat?: (value: number) => string
  onSelect?: (item: UnitMatrixItem) => void
}

const CELL_WIDTH = 56
const CELL_HEIGHT = 40
const GAP = 8
const PAD = 8
const MAX_COLUMNS = 4

function safeValue(value: number): number {
  return Number.isFinite(value) ? value : 0
}

function deriveGroups(
  items: readonly UnitMatrixItem[],
  groups: readonly string[] | undefined,
): string[] {
  if (groups) return [...groups]
  const seen: string[] = []
  for (const item of items) {
    if (item.group && !seen.includes(item.group)) seen.push(item.group)
  }
  return seen
}

export function UnitMatrix({
  items,
  groups,
  title,
  valueFormat,
  onSelect,
}: UnitMatrixProps) {
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  const format = (value: number) => (valueFormat ?? String)(safeValue(value))
  const groupList = deriveGroups(items, groups)
  const activeGroup =
    selectedGroup !== null && groupList.includes(selectedGroup)
      ? selectedGroup
      : null
  const visible =
    activeGroup === null
      ? items
      : items.filter((item) => item.group === activeGroup)

  const activate = (item: UnitMatrixItem) => {
    onSelect?.(item)
    announce(`${item.label}: ${format(item.value)}`)
  }

  const handleKeyDown = (
    event: KeyboardEvent<SVGRectElement>,
    item: UnitMatrixItem,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      activate(item)
    }
  }

  const columns = Math.max(1, Math.min(MAX_COLUMNS, visible.length))
  const rows = Math.max(1, Math.ceil(visible.length / columns))
  const naturalWidth = PAD * 2 + columns * CELL_WIDTH + (columns - 1) * GAP
  const { containerRef, width } = useChartWidth<HTMLDivElement>(naturalWidth)
  const viewWidth = Math.max(1, width)
  const cellWidth = Math.max(
    1,
    (viewWidth - PAD * 2 - (columns - 1) * GAP) / columns,
  )
  const height = PAD * 2 + rows * CELL_HEIGHT + (rows - 1) * GAP

  return (
    <div className="folio-unit-matrix-chart" ref={containerRef}>
      {groupList.length > 0 ? (
        <div
          className="folio-seg-group"
          role="group"
          aria-label={title ? `${title} groups` : 'Filter groups'}
        >
          <button
            type="button"
            className="folio-seg-btn"
            aria-pressed={activeGroup === null}
            onClick={() => setSelectedGroup(null)}
          >
            All
          </button>
          {groupList.map((group) => (
            <button
              key={group}
              type="button"
              className="folio-seg-btn"
              aria-pressed={activeGroup === group}
              onClick={() => setSelectedGroup(group)}
            >
              {group}
            </button>
          ))}
        </div>
      ) : null}
      {visible.length === 0 ? (
        <p className="folio-chart-empty">No data</p>
      ) : (
        <svg
          className="folio-unit-matrix"
          viewBox={`0 0 ${viewWidth} ${height}`}
          role="group"
          aria-label={title ?? 'Unit matrix'}
        >
          {visible.map((item, index) => {
            const column = index % columns
            const row = Math.floor(index / columns)
            const x = PAD + column * (cellWidth + GAP)
            const y = PAD + row * (CELL_HEIGHT + GAP)
            return (
              <rect
                key={item.id}
                className="folio-unit-rect"
                x={x}
                y={y}
                width={cellWidth}
                height={CELL_HEIGHT}
                tabIndex={0}
                role="button"
                aria-label={`${item.label}: ${format(item.value)}`}
                onFocus={() => announce(`${item.label}: ${format(item.value)}`)}
                onClick={() => activate(item)}
                onKeyDown={(event) => handleKeyDown(event, item)}
              >
                <title>{format(item.value)}</title>
              </rect>
            )
          })}
        </svg>
      )}
    </div>
  )
}
