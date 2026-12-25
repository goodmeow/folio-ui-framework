export function announce(message: string): void {
  if (typeof document === 'undefined' || !document.body) return
  let region = document.querySelector<HTMLDivElement>('[data-folio-live-region]')
  if (!region) {
    region = document.createElement('div')
    region.setAttribute('data-folio-live-region', '')
    region.className = 'folio-sr-only'
    region.setAttribute('aria-live', 'polite')
    region.setAttribute('aria-atomic', 'true')
    document.body.appendChild(region)
  }
  region.textContent = message
}
