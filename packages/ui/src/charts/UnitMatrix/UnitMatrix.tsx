import { useRef, useState, type KeyboardEvent } from 'react'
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

const CELL_WIDTH = 120
const CELL_HEIGHT = 56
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

function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text
  if (maxChars <= 1) return '…'
  return `${text.slice(0, maxChars - 1)}…`
}

export function UnitMatrix({
  items,
  groups,
  title,
  valueFormat,
  onSelect,
}: UnitMatrixProps) {
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  const [rawActiveIndex, setRawActiveIndex] = useState(0)
  const rectRefs = useRef<Array<SVGRectElement | null>>([])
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
  const activeIndex =
    visible.length === 0
      ? -1
      : Math.min(Math.max(rawActiveIndex, 0), visible.length - 1)

  const chooseGroup = (group: string | null) => {
    setSelectedGroup(group)
    setRawActiveIndex(0)
  }

  const activate = (item: UnitMatrixItem) => {
    onSelect?.(item)
    announce(`${item.label}: ${format(item.value)}`)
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
  const maxChars = Math.max(4, Math.floor((cellWidth - 16) / 6.3))
  const maxAbs = visible.reduce(
    (current, item) => Math.max(current, Math.abs(safeValue(item.value))),
    0,
  )
  const levelFor = (value: number) => {
    const magnitude = Math.abs(safeValue(value))
    if (magnitude <= 0 || maxAbs <= 0) return 0
    return Math.min(4, Math.floor((magnitude / maxAbs) * 4))
  }

  const handleKeyDown = (
    event: KeyboardEvent<SVGRectElement>,
    index: number,
  ) => {
    const item = visible[index]
    if (!item) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      activate(item)
      return
    }
    const column = index % columns
    const row = Math.floor(index / columns)
    let next = index
    switch (event.key) {
      case 'ArrowLeft':
        if (column > 0) next = index - 1
        break
      case 'ArrowRight':
        if (column < columns - 1 && index + 1 < visible.length) {
          next = index + 1
        }
        break
      case 'ArrowUp':
        if (row > 0) next = index - columns
        break
      case 'ArrowDown':
        if (index + columns < visible.length) next = index + columns
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = visible.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    if (next === index) return
    setRawActiveIndex(next)
    rectRefs.current[next]?.focus()
  }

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
            onClick={() => chooseGroup(null)}
          >
            All
          </button>
          {groupList.map((group) => (
            <button
              key={group}
              type="button"
              className="folio-seg-btn"
              aria-pressed={activeGroup === group}
              onClick={() => chooseGroup(group)}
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
            const label = `${item.label}: ${format(item.value)}`
            const valueText = format(item.value)
            const level = levelFor(item.value)
            return (
              <g
                key={item.id}
                className={`folio-unit-cell folio-unit-cell--level-${level}`}
              >
                <rect
                  ref={(element) => {
                    rectRefs.current[index] = element
                  }}
                  className="folio-unit-rect"
                  x={x}
                  y={y}
                  width={cellWidth}
                  height={CELL_HEIGHT}
                  tabIndex={index === activeIndex ? 0 : -1}
                  role="button"
                  aria-label={label}
                  onFocus={() => {
                    setRawActiveIndex(index)
                    announce(label)
                  }}
                  onClick={() => activate(item)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                >
                  <title>{valueText}</title>
                </rect>
                <text
                  className="folio-unit-label"
                  x={x + 8}
                  y={y + 22}
                  pointerEvents="none"
                  aria-hidden="true"
                >
                  {truncateText(item.label, maxChars)}
                </text>
                <text
                  className="folio-unit-value"
                  x={x + 8}
                  y={y + 43}
                  pointerEvents="none"
                  aria-hidden="true"
                >
                  {truncateText(valueText, maxChars)}
                </text>
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}
