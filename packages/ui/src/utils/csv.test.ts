import { afterEach, describe, expect, it, vi } from 'vitest'
import { downloadCsv, escapeCsvCell, toCsv, type CsvColumn } from './csv'

interface CsvRow {
  name: string
  amount: number | null
  note?: string | null
  active: boolean
}

const columns: readonly CsvColumn<CsvRow>[] = [
  { key: 'name', header: 'Name', value: (row) => row.name },
  { key: 'amount', header: 'Amount', value: (row) => row.amount },
  { key: 'note', header: 'Note', value: (row) => row.note },
  { key: 'active', header: 'Active', value: (row) => row.active },
]

const rows: readonly CsvRow[] = [
  { name: 'North', amount: 300, note: 'a,b', active: true },
  { name: '=South', amount: null, note: undefined, active: false },
]

function readBlobBytes(blob: Blob): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () =>
      resolve(new Uint8Array(reader.result as ArrayBuffer))
    reader.onerror = () => reject(reader.error)
    reader.readAsArrayBuffer(blob)
  })
}

function stubCsvDownload() {
  const createObjectURL = vi.fn((_blob: Blob) => 'blob:folio-csv')
  const revokeObjectURL = vi.fn()
  const originalCreate = Object.getOwnPropertyDescriptor(
    URL,
    'createObjectURL',
  )
  const originalRevoke = Object.getOwnPropertyDescriptor(
    URL,
    'revokeObjectURL',
  )
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    writable: true,
    value: createObjectURL,
  })
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    writable: true,
    value: revokeObjectURL,
  })
  let clicked:
    | { download: string; href: string; inDocument: boolean }
    | undefined
  const clickSpy = vi
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(function (this: HTMLAnchorElement) {
      clicked = {
        download: this.download,
        href: this.getAttribute('href') ?? '',
        inDocument: document.body.contains(this),
      }
    })

  const restore = () => {
    clickSpy.mockRestore()
    if (originalCreate) {
      Object.defineProperty(URL, 'createObjectURL', originalCreate)
    } else {
      Reflect.deleteProperty(URL, 'createObjectURL')
    }
    if (originalRevoke) {
      Object.defineProperty(URL, 'revokeObjectURL', originalRevoke)
    } else {
      Reflect.deleteProperty(URL, 'revokeObjectURL')
    }
  }

  return {
    createObjectURL,
    revokeObjectURL,
    restore,
    getClicked: () => clicked,
  }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('escapeCsvCell', () => {
  it('returns an empty string for null and undefined', () => {
    expect(escapeCsvCell(null)).toBe('')
    expect(escapeCsvCell(undefined)).toBe('')
  })

  it('converts plain values without quoting', () => {
    expect(escapeCsvCell('plain')).toBe('plain')
    expect(escapeCsvCell(42)).toBe('42')
    expect(escapeCsvCell(true)).toBe('true')
    expect(escapeCsvCell('')).toBe('')
  })

  it('quotes cells containing commas, quotes, and newlines and doubles inner quotes', () => {
    expect(escapeCsvCell('a,b')).toBe('"a,b"')
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""')
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"')
    expect(escapeCsvCell('line1\rline2')).toBe('"line1\rline2"')
    expect(escapeCsvCell('a,"b"')).toBe('"a,""b"""')
  })

  it.each([
    ['=SUM(A1)', "'=SUM(A1)"],
    ['+1', "'+1"],
    ['-2', "'-2"],
    ['@cmd', "'@cmd"],
    ['\t=1', "'\t=1"],
    ['\r=1', `"'\r=1"`],
    ['=1,2', `"'=1,2"`],
    [' =1+1', "' =1+1"],
    ['  @SUM(A1)', "'  @SUM(A1)"],
    ['\n=1', `"'\n=1"`],
    ['\u00a0=1', "'\u00a0=1"],
    ['\tplain', "'\tplain"],
    ['\rplain', `"'\rplain"`],
    ['\nplain', `"'\nplain"`],
    ['\x01plain', "'\x01plain"],
  ])('neutralizes formula-leading cell %j', (value, expected) => {
    expect(escapeCsvCell(value)).toBe(expected)
  })

  it('leaves whitespace-prefixed plain text and non-leading triggers unchanged', () => {
    expect(escapeCsvCell('  hello')).toBe('  hello')
    expect(escapeCsvCell('a=b')).toBe('a=b')
  })
})

describe('toCsv', () => {
  it('renders headers and rows with CRLF separators and no trailing newline', () => {
    const csv = toCsv(rows, columns)
    expect(csv).toBe(
      'Name,Amount,Note,Active\r\n' +
        'North,300,"a,b",true\r\n' +
        "'=South,,,false",
    )
    expect(csv.endsWith('\n')).toBe(false)
  })

  it('escapes header cells and renders a header-only file for empty rows', () => {
    const escapedColumns: readonly CsvColumn<CsvRow>[] = [
      { key: 'name', header: 'Region, Name', value: (row) => row.name },
      { key: 'amount', header: 'Amount "USD"', value: (row) => row.amount },
    ]
    expect(toCsv([], escapedColumns)).toBe(
      '"Region, Name","Amount ""USD"""',
    )
    expect(toCsv(rows, escapedColumns)).toBe(
      '"Region, Name","Amount ""USD"""\r\nNorth,300\r\n\'=South,',
    )
  })
})

describe('downloadCsv', () => {
  it('downloads a UTF-8 BOM CSV blob and revokes the object URL', async () => {
    const stub = stubCsvDownload()
    try {
      downloadCsv('regions.csv', rows, columns)

      expect(stub.createObjectURL).toHaveBeenCalledTimes(1)
      const blob = stub.createObjectURL.mock.calls[0][0]
      expect(blob).toBeInstanceOf(Blob)
      expect(blob.type).toBe('text/csv;charset=utf-8;')

      const bytes = await readBlobBytes(blob)
      expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf])
      const text = new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes)
      expect(text).toBe(`\uFEFF${toCsv(rows, columns)}`)

      expect(stub.getClicked()).toEqual({
        download: 'regions.csv',
        href: 'blob:folio-csv',
        inDocument: true,
      })
      expect(document.querySelector('a[download]')).toBeNull()
      expect(stub.revokeObjectURL).toHaveBeenCalledWith('blob:folio-csv')
      expect(stub.revokeObjectURL).toHaveBeenCalledTimes(1)
    } finally {
      stub.restore()
    }
  })
})
