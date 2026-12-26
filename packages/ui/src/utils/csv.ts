export interface CsvColumn<T> {
  key: string
  header: string
  value: (row: T) => string | number | boolean | null | undefined
}

export function escapeCsvCell(value: unknown): string {
  if (value == null) return ''
  let text = String(value)
  // Spreadsheets may trim leading whitespace/control characters before detecting a formula.
  if (/^[\u0000-\u001f\u007f-\u009f]|^\s*[=+\-@]/.test(text)) {
    text = `'${text}`
  }
  if (/[",\n\r]/.test(text)) {
    text = `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function toCsv<T>(
  rows: readonly T[],
  columns: readonly CsvColumn<T>[],
): string {
  const header = columns
    .map((column) => escapeCsvCell(column.header))
    .join(',')
  const body = rows.map((row) =>
    columns.map((column) => escapeCsvCell(column.value(row))).join(','),
  )
  return [header, ...body].join('\r\n')
}

export function downloadCsv<T>(
  filename: string,
  rows: readonly T[],
  columns: readonly CsvColumn<T>[],
): void {
  const blob = new Blob([`\uFEFF${toCsv(rows, columns)}`], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
