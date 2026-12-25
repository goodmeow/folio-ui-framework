import {
  forwardRef,
  useId,
  type CSSProperties,
  type DialogHTMLAttributes,
} from 'react'
import { useTheme } from '../../theme/useTheme'
import type { FolioTheme } from '../../theme/themes'
import { cx } from '../../utils/cx'
import { Button } from '../Button/Button'
import { Drawer } from '../Drawer/Drawer'

export interface ThemePanelProps
  extends Omit<
    DialogHTMLAttributes<HTMLDialogElement>,
    'open' | 'onClose' | 'onCancel' | 'title' | 'children'
  > {
  open: boolean
  onClose: () => void
  className?: string
}

function swatchStyle(theme: FolioTheme): CSSProperties {
  const [paper, band, a, b, c] = theme.swatches
  return {
    '--swatch-paper': paper,
    '--swatch-band': band,
    '--swatch-a': a,
    '--swatch-b': b,
    '--swatch-c': c,
  } as CSSProperties
}

export const ThemePanel = forwardRef<HTMLDialogElement, ThemePanelProps>(
  function ThemePanel({ open, onClose, className, ...rest }, ref) {
    const { theme, setTheme, themes } = useTheme()
    const groupName = useId()

    return (
      <Drawer
        {...rest}
        ref={ref}
        open={open}
        onClose={onClose}
        title="Themes"
        className={cx('folio-theme-panel', className)}
        footer={
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        }
      >
        <div
          className="folio-theme-options"
          role="radiogroup"
          aria-label="Themes"
        >
          {themes.map((item) => (
            <label key={item.id} className="folio-theme-option">
              <input
                type="radio"
                name={groupName}
                value={item.id}
                checked={item.id === theme}
                onChange={() => setTheme(item.id)}
              />
              <span
                className="folio-theme-swatch"
                data-swatch={item.id}
                style={swatchStyle(item)}
                aria-hidden="true"
              >
                <span className="folio-theme-swatch-band" data-part="band" />
                <span className="folio-theme-swatch-text" data-part="text" />
                <span className="folio-theme-swatch-bars">
                  <span
                    className="folio-theme-swatch-bar folio-theme-swatch-bar--a"
                    data-part="bar"
                  />
                  <span
                    className="folio-theme-swatch-bar folio-theme-swatch-bar--b"
                    data-part="bar"
                  />
                  <span
                    className="folio-theme-swatch-bar folio-theme-swatch-bar--c"
                    data-part="bar"
                  />
                </span>
                <span className="folio-theme-swatch-ramp">
                  {Array.from({ length: 6 }, (_, index) => (
                    <span
                      key={index}
                      className="folio-theme-swatch-ramp-cell"
                      data-part="ramp-cell"
                    />
                  ))}
                </span>
              </span>
              <span className="folio-theme-option-text">
                <span className="folio-theme-option-label">{item.label}</span>
                <span className="folio-theme-option-note">{item.note}</span>
              </span>
            </label>
          ))}
        </div>
      </Drawer>
    )
  },
)
ThemePanel.displayName = 'FolioThemePanel'
