import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { announce } from '../../utils/announce'
import { cx } from '../../utils/cx'
import { clamp, extent, linePoints } from '../chart-math'
import { useChartWidth } from '../useChartWidth'

export interface ScrollLinePoint {
  label: string
  value: number
}

export interface ScrollMilestone {
  id: string
  label: string
  value: number
  detail?: ReactNode
}

export interface ScrollLineChartProps {
  points: readonly ScrollLinePoint[]
  milestones?: readonly ScrollMilestone[]
  title?: string
}

const WIDTH = 640
const HEIGHT = 200
const PAD = 14
const MILESTONE_INSET = 8

function finite(value: number): number {
  return Number.isFinite(value) ? value : 0
}

function displayValue(value: number): string {
  return Number.isFinite(value) ? String(value) : '—'
}

export function ScrollLineChart({
  points,
  milestones = [],
  title,
}: ScrollLineChartProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])
  const { containerRef, width } = useChartWidth<HTMLDivElement>(WIDTH)
  const viewWidth = Math.max(1, width)
  const pad = Math.min(PAD, viewWidth / 2)

  const finitePoints = points.filter((point) => Number.isFinite(point.value))
  const values = finitePoints.map((point) => point.value)
  const [min, max] = extent(values)

  const activeMilestoneIndex =
    milestones.length > 0
      ? Math.min(Math.max(activeIndex, 0), milestones.length - 1)
      : -1
  const activeMilestone =
    activeMilestoneIndex >= 0 ? milestones[activeMilestoneIndex] : null

  const ratioFor = (value: number): number => {
    if (!Number.isFinite(value)) return 0.5
    if (!(max > min)) return 0.5
    return clamp((value - min) / (max - min), 0, 1)
  }

  const positionFor = (ratio: number): number => {
    const safeRatio = clamp(Number.isFinite(ratio) ? ratio : 0, 0, 1)
    return MILESTONE_INSET + safeRatio * (100 - MILESTONE_INSET * 2)
  }

  const activate = (index: number) => {
    const next = clamp(index, 0, milestones.length - 1)
    setActiveIndex(next)
    const milestone = milestones[next]
    if (milestone) announce(`${milestone.label}: ${displayValue(milestone.value)}`)
  }

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next = index
    switch (event.key) {
      case 'ArrowLeft':
        next = index - 1
        break
      case 'ArrowRight':
        next = index + 1
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = milestones.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    const clamped = clamp(next, 0, milestones.length - 1)
    if (clamped === index) return
    setActiveIndex(clamped)
    buttonRefs.current[clamped]?.focus()
    const milestone = milestones[clamped]
    if (milestone) announce(`${milestone.label}: ${displayValue(milestone.value)}`)
  }

  if (finitePoints.length === 0) {
    return (
      <div className="folio-scroll-line-chart" ref={containerRef}>
        <p className="folio-chart-empty">No data</p>
      </div>
    )
  }

  const pointsAttr = linePoints(values, viewWidth, HEIGHT, PAD)
  const accentY =
    activeMilestone !== null
      ? (HEIGHT - PAD) -
        ratioFor(activeMilestone.value) * (HEIGHT - PAD * 2)
      : null

  return (
    <div className="folio-scroll-line-chart" ref={containerRef}>
      <svg
        className="folio-scroll-line"
        viewBox={`0 0 ${viewWidth} ${HEIGHT}`}
        role="img"
        aria-label={title ?? 'Scroll line chart'}
      >
        <polyline
          className="folio-scroll-line-path"
          points={pointsAttr}
          pathLength={1}
          fill="none"
        />
        {finitePoints.length === 1 ? (
          <circle
            className="folio-scroll-line-point"
            cx={pad}
            cy={HEIGHT / 2}
            r={4}
          />
        ) : null}
        {accentY !== null && Number.isFinite(accentY) ? (
          <path
            className="folio-scroll-line-accent"
            d={`M ${pad} ${finite(accentY)} L ${viewWidth - pad} ${finite(accentY)}`}
          />
        ) : null}
      </svg>
      {milestones.length > 0 ? (
        <div
          className="folio-milestone-list"
          role="group"
          aria-label={title ? `${title} milestones` : 'Milestones'}
        >
          <div className="folio-milestone-track">
            {milestones.map((milestone, index) => {
              const active = index === activeMilestoneIndex
              const ratio = ratioFor(milestone.value)
              return (
                <button
                  key={milestone.id}
                  ref={(element) => {
                    buttonRefs.current[index] = element
                  }}
                  type="button"
                  className={cx(
                    'folio-milestone-btn',
                    active && 'is-active',
                  )}
                  aria-pressed={active}
                  tabIndex={active ? 0 : -1}
                  data-milestone-id={milestone.id}
                  style={{
                    left: `${positionFor(ratio)}%`,
                  }}
                  onClick={() => activate(index)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                >
                  {milestone.label}
                </button>
              )
            })}
          </div>
          {activeMilestone ? (
            <div className="folio-milestone-detail" aria-live="polite">
              {activeMilestone.detail ?? (
                <>
                  <strong>{activeMilestone.label}</strong>{' '}
                  {displayValue(activeMilestone.value)}
                </>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
