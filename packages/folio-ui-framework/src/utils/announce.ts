type ScheduledAnnouncement =
  | { type: 'raf'; id: number }
  | { type: 'timeout'; id: ReturnType<typeof setTimeout> }

let scheduled: ScheduledAnnouncement | null = null

function cancelScheduledAnnouncement(): void {
  if (!scheduled) return
  if (scheduled.type === 'raf') {
    if (typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(scheduled.id)
    }
  } else {
    clearTimeout(scheduled.id)
  }
  scheduled = null
}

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
  cancelScheduledAnnouncement()
  region.textContent = ''
  const target = region
  if (typeof requestAnimationFrame === 'function') {
    const id = requestAnimationFrame(() => {
      scheduled = null
      target.textContent = message
    })
    scheduled = { type: 'raf', id }
  } else {
    const id = setTimeout(() => {
      scheduled = null
      target.textContent = message
    }, 0)
    scheduled = { type: 'timeout', id }
  }
}
