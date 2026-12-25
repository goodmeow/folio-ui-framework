export interface GridOverlayProps {
  visible?: boolean
}

const COLUMNS = Array.from({ length: 12 }, (_, index) => index)

export function GridOverlay({ visible = false }: GridOverlayProps) {
  if (!visible) return null
  return (
    <div className="folio-grid-overlay" aria-hidden="true">
      {COLUMNS.map((column) => (
        <span key={column} className="folio-grid-overlay-col" />
      ))}
    </div>
  )
}
