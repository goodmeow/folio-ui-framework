import {
  forwardRef,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useScrollProgress } from '../../hooks/useScrollProgress'
import { cx } from '../../utils/cx'

export interface MastheadSection {
  id: string
  label: string
}

export interface MastheadBandProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  folio: string
  title: string
  sections?: readonly MastheadSection[]
  activeSection?: number
  onNavigate?: (index: number) => void
  actionLabel?: string
  onAction?: () => void
  logo?: ReactNode
  previewProgress?: number
  className?: string
}

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(1, Math.max(0, value))
}

function formatNumber(value: number): string {
  return String(value).padStart(2, '0')
}

export const MastheadBand = forwardRef<HTMLElement, MastheadBandProps>(
  function MastheadBand(
    {
      folio,
      title,
      sections = [],
      activeSection = 0,
      onNavigate,
      actionLabel,
      onAction,
      logo,
      previewProgress,
      className,
      onKeyDown,
      ...rest
    },
    ref,
  ) {
    const scrollProgress = useScrollProgress()
    const progress = clampProgress(previewProgress ?? scrollProgress)
    const [pagerOpen, setPagerOpen] = useState(false)
    const dropdownId = useId()
    const toggleRef = useRef<HTMLButtonElement>(null)
    const hasSections = sections.length > 0
    const activeIndex = hasSections
      ? Math.min(Math.max(activeSection, 0), sections.length - 1)
      : 0

    const closePager = () => {
      setPagerOpen(false)
      toggleRef.current?.focus()
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
      onKeyDown?.(event)
      if (event.defaultPrevented) return
      if (event.key === 'Escape' && pagerOpen) {
        event.preventDefault()
        closePager()
      }
    }

    return (
      <header
        ref={ref}
        {...rest}
        className={cx('folio-band', className)}
        onKeyDown={handleKeyDown}
      >
        <div className="folio-band-left">
          <span className="folio-band-folio">{folio}</span>
          <span className="folio-band-title">{title}</span>
        </div>

        <div className="folio-band-logotype">
          {logo != null && (
            <>
              <span className="folio-band-logotype-brand">{logo}</span>
              <span className="folio-band-logotype-rule" aria-hidden="true" />
            </>
          )}
          <span className="folio-band-logotype-title">{title}</span>
        </div>

        <div className="folio-band-right">
          {hasSections && (
            <>
              <nav className="folio-band-pager" aria-label="Sections">
                {sections.map((section, index) => {
                  const active = index === activeIndex
                  const number = formatNumber(index + 1)
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={cx(
                        'folio-pager-btn',
                        active && 'folio-pager-active',
                      )}
                      aria-current={active ? 'page' : undefined}
                      aria-label={`${number} ${section.label}`}
                      onClick={() => onNavigate?.(index)}
                    >
                      {active && (
                        <span
                          className="folio-pager-circle"
                          aria-hidden="true"
                        />
                      )}
                      <span className="folio-pager-num">{number}</span>
                    </button>
                  )
                })}
              </nav>

              <button
                ref={toggleRef}
                type="button"
                className="folio-band-pager-toggle"
                aria-expanded={pagerOpen}
                aria-controls={pagerOpen ? dropdownId : undefined}
                onClick={() => {
                  if (pagerOpen) closePager()
                  else setPagerOpen(true)
                }}
              >
                <span aria-hidden="true">←</span>
                <span>{`Section ${formatNumber(activeIndex + 1)} / ${formatNumber(sections.length)}`}</span>
                <span aria-hidden="true">→</span>
              </button>

              {pagerOpen && (
                <ul id={dropdownId} className="folio-band-pager-dropdown">
                  {sections.map((section, index) => {
                    const active = index === activeIndex
                    return (
                      <li key={section.id}>
                        <button
                          type="button"
                          className="folio-band-pager-dropdown-item"
                          aria-current={active ? 'page' : undefined}
                          onClick={() => {
                            closePager()
                            onNavigate?.(index)
                          }}
                        >
                          <span className="folio-pager-num">
                            {formatNumber(index + 1)}
                          </span>
                          <span>{section.label}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </>
          )}

          {actionLabel && (
            <button
              type="button"
              className="folio-band-btn"
              onClick={onAction}
            >
              {actionLabel}
            </button>
          )}
        </div>

        <div
          className="folio-band-progress"
          aria-hidden="true"
          style={{ transform: `scaleX(${progress})` }}
        />
      </header>
    )
  },
)
MastheadBand.displayName = 'FolioMastheadBand'
