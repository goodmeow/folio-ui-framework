import {
  useState,
  type ComponentType,
  type ReactNode,
} from 'react'
import {
  Badge,
  Button,
  ChartFigure,
  DataIndexTable,
  DataTable,
  Dialog,
  Drawer,
  DumbbellChart,
  GridOverlay,
  Heatmap,
  KpiStrip,
  LikertBars,
  MastheadBand,
  RotatedBarsStage,
  ScatterPlot,
  ScrollLineChart,
  ScrollyStackedColumns,
  Segmented,
  StackedBarChart,
  TextInput,
  ThemePanel,
  Tooltip,
  UnitMatrix,
  WaffleLattice,
  useTheme,
  type ChartFigureColumn,
  type DataIndexColumn,
  type DataIndexFilter,
  type DataTableColumn,
  type LikertRow,
  type MastheadSection,
  type ScatterPoint,
  type ScrollyStackedSeries,
  type ScrollyStackedStep,
  type SegmentedOption,
  type UnitMatrixItem,
} from '@goodmeow-prj/folio-ui-prj'
import type { PageId } from './pages'

type FigureTable = {
  columns: readonly ChartFigureColumn[]
  rows: readonly Record<string, ReactNode>[]
}

/* Overview */

type Edition = 'morning' | 'evening'

const EDITION_OPTIONS: readonly SegmentedOption<Edition>[] = [
  { value: 'morning', label: 'Morning edition' },
  { value: 'evening', label: 'Evening edition' },
]

function OverviewDemo() {
  const [edition, setEdition] = useState<Edition>('morning')
  const items =
    edition === 'morning'
      ? [
          { label: 'Paid subscribers', value: '1.4M', delta: '+8.2%', note: 'Year over year' },
          { label: 'Renewal rate', value: '72%', delta: '+3.1 pts' },
          { label: 'Digital share', value: '44%', note: 'Of total revenue' },
          { label: 'Editions shipped', value: '312', note: 'This quarter' },
        ]
      : [
          { label: 'Evening readers', value: '860K', delta: '+4.6%', note: 'Last 30 days' },
          { label: 'Newsletter opens', value: '51%', delta: '+1.8 pts' },
          { label: 'Audio completes', value: '63%', note: 'Of started episodes' },
          { label: 'Briefings sent', value: '96', note: 'This quarter' },
        ]

  return (
    <div className="folio-docs-stack">
      <div className="folio-docs-row">
        <Badge variant="band">Folio 001</Badge>
        <Badge variant="follow">7 WCAG AA themes</Badge>
        <Badge variant="sub">v{__FOLIO_VERSION__}</Badge>
      </div>
      <Segmented
        options={EDITION_OPTIONS}
        value={edition}
        onChange={setEdition}
        ariaLabel="Sample edition"
      />
      <KpiStrip items={items} />
    </div>
  )
}

/* Theme */

function ThemeDemo() {
  const { theme, themes, setTheme } = useTheme()
  const current = themes.find((item) => item.id === theme) ?? themes[0]

  return (
    <div className="folio-docs-stack">
      {current ? (
        <>
          <div className="folio-docs-swatch-row" aria-hidden="true">
            {current.swatches.map((swatch, index) => (
              <span
                key={index}
                className="folio-docs-swatch"
                style={{ background: swatch }}
              />
            ))}
          </div>
          <p className="folio-docs-note">
            <strong>{current.label}</strong> — {current.note}
          </p>
        </>
      ) : null}
      <div className="folio-docs-row" role="group" aria-label="Switch theme">
        {themes.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={item.id === theme ? 'solid' : 'outline'}
            aria-pressed={item.id === theme}
            onClick={() => setTheme(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

/* Primitives */

function ButtonDemo() {
  const [loading, setLoading] = useState(false)

  return (
    <div className="folio-docs-stack">
      <div className="folio-docs-row">
        <Button variant="solid" onClick={() => setLoading((value) => !value)}>
          Publish edition
        </Button>
        <Button variant="outline">Save draft</Button>
        <Button variant="ghost">Preview</Button>
      </div>
      <div className="folio-docs-row">
        <Button size="sm" variant="solid">
          Small
        </Button>
        <Button size="md" variant="solid">
          Medium
        </Button>
        <Button size="lg" variant="solid">
          Large
        </Button>
      </div>
      <div className="folio-docs-row">
        <Button
          variant="outline"
          loading={loading}
          onClick={() => setLoading((value) => !value)}
        >
          {loading ? 'Sending…' : 'Send newsletter'}
        </Button>
        <Button variant="outline" disabled>
          Disabled
        </Button>
      </div>
    </div>
  )
}

type FormatOption = 'print' | 'web' | 'audio' | 'video'

const FORMAT_OPTIONS: readonly SegmentedOption<FormatOption>[] = [
  { value: 'print', label: 'Print' },
  { value: 'web', label: 'Web' },
  { value: 'audio', label: 'Audio' },
  { value: 'video', label: 'Video (soon)', disabled: true },
]

function SegmentedDemo() {
  const [format, setFormat] = useState<FormatOption>('print')

  return (
    <div className="folio-docs-stack">
      <Segmented
        options={FORMAT_OPTIONS}
        value={format}
        onChange={setFormat}
        ariaLabel="Edition format"
      />
      <p className="folio-docs-note">Selected format: {format}</p>
    </div>
  )
}

function TextInputDemo() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('ada@')

  return (
    <div className="folio-docs-stack">
      <TextInput
        label="Reader name"
        hint="Shown on the letters page."
        placeholder="Ada Lovelace"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <TextInput
        label="Email address"
        type="email"
        value={email}
        error="Enter a complete email address."
        onChange={(event) => setEmail(event.target.value)}
      />
    </div>
  )
}

function BadgeDemo() {
  return (
    <div className="folio-docs-row">
      <Badge variant="gift">Gift</Badge>
      <Badge variant="sub">Subscriber</Badge>
      <Badge variant="follow">Follow</Badge>
      <Badge variant="share">Share</Badge>
      <Badge variant="join">Join</Badge>
      <Badge variant="band">Folio 001</Badge>
    </div>
  )
}

function TooltipDemo() {
  return (
    <div className="folio-docs-row">
      <Tooltip
        placement="top"
        content={
          <span>
            <strong>7 WCAG AA themes</strong>
            <br />
            Saved to localStorage and restored before first paint.
          </span>
        }
      >
        <Button variant="outline">Hover or focus for details</Button>
      </Tooltip>
      <Tooltip placement="right" content="Draft saved locally.">
        <Button variant="ghost">Right placement</Button>
      </Tooltip>
    </div>
  )
}

/* Overlays and shell */

function DialogDemo() {
  const [open, setOpen] = useState(false)

  return (
    <div className="folio-docs-stack">
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Publish this edition?"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Publish</Button>
          </>
        }
      >
        <p className="folio-docs-prose">
          Publishing sends the current draft to the morning edition and locks
          further edits until the next cycle.
        </p>
      </Dialog>
    </div>
  )
}

function DrawerDemo() {
  const [open, setOpen] = useState(false)

  return (
    <div className="folio-docs-stack">
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Reader notes"
        footer={
          <Button variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        }
      >
        <p className="folio-docs-prose">
          Notes stay on this device until the next sync. The drawer traps focus
          and closes on Escape or the backdrop.
        </p>
      </Drawer>
    </div>
  )
}

function ThemePanelDemo() {
  const [open, setOpen] = useState(false)

  return (
    <div className="folio-docs-stack">
      <Button onClick={() => setOpen(true)}>Open theme panel</Button>
      <p className="folio-docs-note">
        Use the panel to switch live between all seven bundled themes.
      </p>
      <ThemePanel open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

const MASTHEAD_SECTIONS: readonly MastheadSection[] = [
  { id: 'opening', label: 'Opening' },
  { id: 'markets', label: 'Markets' },
  { id: 'culture', label: 'Culture' },
  { id: 'closing', label: 'Closing' },
]

function MastheadBandDemo() {
  const [active, setActive] = useState(0)
  const [subscribed, setSubscribed] = useState(false)

  return (
    <div className="folio-docs-stack">
      <div className="folio-docs-band-frame">
        <MastheadBand
          folio="001"
          title="Morning Edition"
          logo={<span>folio | Demo</span>}
          sections={MASTHEAD_SECTIONS}
          activeSection={active}
          onNavigate={setActive}
          actionLabel="Subscribe"
          onAction={() => setSubscribed((value) => !value)}
          previewProgress={0.45}
        />
      </div>
      <p className="folio-docs-note">
        Active section: {active + 1} of {MASTHEAD_SECTIONS.length} · Subscribe{' '}
        {subscribed ? 'on' : 'off'}
      </p>
    </div>
  )
}

function KpiStripDemo() {
  return (
    <KpiStrip
      items={[
        { label: 'Paid subscribers', value: '1.4M', delta: '+8.2%', note: 'Year over year' },
        { label: 'Renewal rate', value: '72%', delta: '+3.1 pts' },
        { label: 'Digital share', value: '44%', note: 'Of total revenue' },
        { label: 'Editions shipped', value: '312', note: 'This quarter' },
      ]}
    />
  )
}

function GridOverlayDemo() {
  const [visible, setVisible] = useState(false)

  return (
    <div className="folio-docs-stack">
      <div className="folio-docs-grid-frame">
        <GridOverlay visible={visible} />
        <p className="folio-docs-grid-copy">
          The overlay draws the 12-column editorial grid with hairline violet
          columns. It is decorative, ignores pointer events, and sits below the
          masthead.
        </p>
      </div>
      <div className="folio-docs-row">
        <Button
          variant="outline"
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? 'Hide grid overlay' : 'Show grid overlay'}
        </Button>
      </div>
    </div>
  )
}

/* Data display */

interface RegionRow {
  id: string
  region: string
  revenue: number
  growth: number
  status: 'Open' | 'Closed'
}

const REGION_ROWS: readonly RegionRow[] = [
  { id: 'north', region: 'North', revenue: 320, growth: 12.4, status: 'Open' },
  { id: 'south', region: 'South', revenue: 180, growth: -2.1, status: 'Closed' },
  { id: 'east', region: 'East', revenue: 260, growth: 6.8, status: 'Open' },
  { id: 'west', region: 'West', revenue: 210, growth: 3.5, status: 'Closed' },
]

const REGION_COLUMNS: readonly DataTableColumn<RegionRow>[] = [
  {
    key: 'region',
    header: 'Region',
    sortable: true,
    sortValue: (row) => row.region,
    render: (row) => row.region,
  },
  {
    key: 'revenue',
    header: 'Revenue',
    align: 'num',
    sortable: true,
    sortValue: (row) => row.revenue,
    render: (row) => '$' + row.revenue.toLocaleString('en-US') + 'k',
  },
  {
    key: 'growth',
    header: 'YoY',
    align: 'num',
    sortable: true,
    sortValue: (row) => row.growth,
    render: (row) => (row.growth > 0 ? '+' : '') + row.growth + '%',
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => (
      <Badge variant={row.status === 'Open' ? 'band' : 'sub'}>
        {row.status}
      </Badge>
    ),
  },
]

function DataTableDemo() {
  return (
    <DataTable
      columns={REGION_COLUMNS}
      rows={REGION_ROWS}
      rowKey={(row) => row.id}
      caption="Regional revenue and status"
      defaultSort={{ key: 'revenue', direction: 'desc' }}
    />
  )
}

interface IndexRow {
  id: string
  region: string
  revenue: number
  share: number
  status: 'Open' | 'Closed'
  trend: readonly number[]
}

const INDEX_ROWS: readonly IndexRow[] = [
  {
    id: 'north',
    region: 'North',
    revenue: 320,
    share: 64,
    status: 'Open',
    trend: [42, 48, 51, 57, 64],
  },
  {
    id: 'south',
    region: 'South',
    revenue: 180,
    share: 36,
    status: 'Closed',
    trend: [44, 42, 40, 38, 36],
  },
  {
    id: 'east',
    region: 'East',
    revenue: 260,
    share: 52,
    status: 'Open',
    trend: [38, 41, 45, 48, 52],
  },
  {
    id: 'west',
    region: 'West',
    revenue: 210,
    share: 42,
    status: 'Closed',
    trend: [46, 45, 44, 43, 42],
  },
  {
    id: 'central',
    region: 'Central',
    revenue: 140,
    share: 28,
    status: 'Open',
    trend: [18, 21, 23, 26, 28],
  },
]

const INDEX_COLUMNS: readonly DataIndexColumn<IndexRow>[] = [
  {
    key: 'region',
    header: 'Region',
    sortValue: (row) => row.region,
    searchValue: (row) => row.region + ' ' + row.status,
  },
  {
    key: 'revenue',
    header: 'Revenue',
    align: 'num',
    sortValue: (row) => row.revenue,
    render: (row) => '$' + row.revenue + 'k',
  },
  {
    key: 'share',
    header: 'Share',
    barValue: (row) => row.share,
  },
  {
    key: 'trend',
    header: 'Trend',
    sparklineValues: (row) => row.trend,
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => (
      <Badge variant={row.status === 'Open' ? 'band' : 'sub'}>
        {row.status}
      </Badge>
    ),
  },
]

const INDEX_FILTERS: readonly DataIndexFilter<IndexRow>[] = [
  { id: 'open', label: 'Open', test: (row) => row.status === 'Open' },
  { id: 'closed', label: 'Closed', test: (row) => row.status === 'Closed' },
]

function DataIndexTableDemo() {
  return (
    <DataIndexTable
      columns={INDEX_COLUMNS}
      rows={INDEX_ROWS}
      rowKey={(row) => row.id}
      caption="Regional index"
      searchPlaceholder="Search regions or status"
      filters={INDEX_FILTERS}
      csvFilename="folio-regions.csv"
    />
  )
}

const FIGURE_COLUMNS: readonly ChartFigureColumn[] = [
  { key: 'quarter', header: 'Quarter' },
  { key: 'print', header: 'Print', align: 'num' },
  { key: 'digital', header: 'Digital', align: 'num' },
  { key: 'audio', header: 'Audio', align: 'num' },
]

const FIGURE_ROWS: readonly Record<string, ReactNode>[] = [
  { quarter: 'Q1', print: '58%', digital: '29%', audio: '13%' },
  { quarter: 'Q2', print: '56%', digital: '31%', audio: '13%' },
  { quarter: 'Q3', print: '55%', digital: '32%', audio: '13%' },
  { quarter: 'Q4', print: '54%', digital: '32%', audio: '14%' },
]

function ChartFigureDemo() {
  return (
    <ChartFigure
      fig="Fig. 01"
      caption="Revenue mix by quarter"
      source="Source: Folio sample data"
      table={{ columns: FIGURE_COLUMNS, rows: FIGURE_ROWS }}
    >
      <StackedBarChart
        title="Revenue mix"
        format={(value) => value + '%'}
        segments={[
          { key: 'print', label: 'Print', value: 54, series: 'a' },
          { key: 'digital', label: 'Digital', value: 32, series: 'b' },
          { key: 'audio', label: 'Audio', value: 14, series: 'c' },
        ]}
      />
    </ChartFigure>
  )
}

/* Charts */

const UNIT_ITEMS: readonly UnitMatrixItem[] = [
  { id: 'press', label: 'Press', value: 82, group: 'Print' },
  { id: 'web', label: 'Web', value: 64, group: 'Digital' },
  { id: 'audio', label: 'Audio', value: 38, group: 'Audio' },
  { id: 'video', label: 'Video', value: 22, group: 'Digital' },
  { id: 'events', label: 'Events', value: 46, group: 'Print' },
  { id: 'podcasts', label: 'Podcasts', value: 58, group: 'Audio' },
]

const UNIT_FIGURE_TABLE: FigureTable = {
  columns: [
    { key: 'channel', header: 'Channel' },
    { key: 'audience', header: 'Audience', align: 'num' },
    { key: 'group', header: 'Group' },
  ],
  rows: UNIT_ITEMS.map((item) => ({
    channel: item.label,
    audience: item.value + '%',
    group: item.group ?? '—',
  })),
}

function UnitMatrixDemo() {
  const [selected, setSelected] = useState('None')

  return (
    <div className="folio-docs-stack">
      <ChartFigure
        fig="Fig. 02"
        caption="Audience by channel"
        source="Source: Folio sample data"
        table={UNIT_FIGURE_TABLE}
      >
        <UnitMatrix
          items={UNIT_ITEMS}
          groups={['Print', 'Digital', 'Audio']}
          title="Audience by channel"
          valueFormat={(value) => value + '%'}
          onSelect={(item) => setSelected(item.label + ': ' + item.value + '%')}
        />
      </ChartFigure>
      <p className="folio-docs-note">Selected: {selected}</p>
    </div>
  )
}

const STACKED_SEGMENTS = [
  { key: 'print', label: 'Print', value: 54, series: 'a' },
  { key: 'digital', label: 'Digital', value: 32, series: 'b' },
  { key: 'audio', label: 'Audio', value: 14, series: 'c' },
] as const

const STACKED_FIGURE_TABLE: FigureTable = {
  columns: [
    { key: 'channel', header: 'Channel' },
    { key: 'share', header: 'Share', align: 'num' },
  ],
  rows: STACKED_SEGMENTS.map((segment) => ({
    channel: segment.label,
    share: segment.value + '%',
  })),
}

function StackedBarChartDemo() {
  return (
    <ChartFigure
      fig="Fig. 03"
      caption="Revenue mix by channel"
      source="Source: Folio sample data"
      table={STACKED_FIGURE_TABLE}
    >
      <StackedBarChart
        title="Revenue mix"
        format={(value) => value + '%'}
        segments={STACKED_SEGMENTS}
      />
    </ChartFigure>
  )
}

const DUMBBELL_ROWS = [
  { id: 'weekly', label: 'Weekly', baseline: 48, latest: 61 },
  { id: 'monthly', label: 'Monthly', baseline: 55, latest: 66 },
  { id: 'annual', label: 'Annual', baseline: 71, latest: 69 },
  { id: 'gift', label: 'Gift', baseline: 39, latest: 47 },
]

const DUMBBELL_FIGURE_TABLE: FigureTable = {
  columns: [
    { key: 'channel', header: 'Channel' },
    { key: 'baseline', header: '2023', align: 'num' },
    { key: 'latest', header: '2026', align: 'num' },
  ],
  rows: DUMBBELL_ROWS.map((row) => ({
    channel: row.label,
    baseline: row.baseline + '%',
    latest: row.latest + '%',
  })),
}

function DumbbellChartDemo() {
  return (
    <ChartFigure
      fig="Fig. 04"
      caption="Renewal rate, 2023 vs 2026"
      source="Source: Folio sample data"
      table={DUMBBELL_FIGURE_TABLE}
    >
      <DumbbellChart
        title="Renewal rate, 2023 vs 2026"
        format={(value) => value + '%'}
        rows={DUMBBELL_ROWS}
      />
    </ChartFigure>
  )
}

const ROTATED_ITEMS = [
  { id: 'print', label: 'Print', value: 54, series: 'a' },
  { id: 'digital', label: 'Digital', value: 34, series: 'b' },
  { id: 'audio', label: 'Audio', value: 12, series: 'c' },
] as const

const ROTATED_FIGURE_TABLE: FigureTable = {
  columns: [
    { key: 'channel', header: 'Channel' },
    { key: 'share', header: 'Share', align: 'num' },
  ],
  rows: ROTATED_ITEMS.map((item) => ({
    channel: item.label,
    share: item.value + '%',
  })),
}

function RotatedBarsStageDemo() {
  const [selected, setSelected] = useState('None')

  return (
    <div className="folio-docs-stack">
      <ChartFigure
        fig="Fig. 05"
        caption="Channel share"
        source="Source: Folio sample data"
        table={ROTATED_FIGURE_TABLE}
      >
        <RotatedBarsStage
          title="Channel share"
          max={100}
          onSelect={(item) => setSelected(item.label + ': ' + item.value + '%')}
          items={ROTATED_ITEMS}
        />
      </ChartFigure>
      <p className="folio-docs-note">Selected: {selected}</p>
    </div>
  )
}

const HEATMAP_ROWS = ['Mon', 'Tue', 'Wed', 'Thu'] as const
const HEATMAP_COLUMNS = ['09:00', '12:00', '15:00', '18:00'] as const
const HEATMAP_VALUES: readonly (readonly number[])[] = [
  [12, 18, 24, 30],
  [14, 22, 28, 26],
  [16, 25, 34, 29],
  [10, 17, 21, 33],
]

const HEATMAP_FIGURE_TABLE: FigureTable = {
  columns: [
    { key: 'day', header: 'Day' },
    { key: '09:00', header: '09:00', align: 'num' },
    { key: '12:00', header: '12:00', align: 'num' },
    { key: '15:00', header: '15:00', align: 'num' },
    { key: '18:00', header: '18:00', align: 'num' },
  ],
  rows: HEATMAP_ROWS.map((day, rowIndex) => ({
    day,
    '09:00': HEATMAP_VALUES[rowIndex][0],
    '12:00': HEATMAP_VALUES[rowIndex][1],
    '15:00': HEATMAP_VALUES[rowIndex][2],
    '18:00': HEATMAP_VALUES[rowIndex][3],
  })),
}

function HeatmapDemo() {
  const [threshold, setThreshold] = useState(15)

  return (
    <ChartFigure
      fig="Fig. 06"
      caption="Engagement by weekday and time slot"
      source="Source: Folio sample data"
      table={HEATMAP_FIGURE_TABLE}
    >
      <Heatmap
        title="Engagement by slot"
        rows={HEATMAP_ROWS}
        columns={HEATMAP_COLUMNS}
        values={HEATMAP_VALUES}
        min={0}
        max={40}
        threshold={threshold}
        onThresholdChange={setThreshold}
      />
    </ChartFigure>
  )
}

type WaffleScenario = 'renewal' | 'growth'

const WAFFLE_OPTIONS: readonly SegmentedOption<WaffleScenario>[] = [
  { value: 'renewal', label: 'Renewals' },
  { value: 'growth', label: 'New subscriptions' },
]

function WaffleLatticeDemo() {
  const [scenario, setScenario] = useState<WaffleScenario>('renewal')
  const isRenewal = scenario === 'renewal'
  const filled = isRenewal ? 72 : 54
  const hatched = isRenewal ? 11 : 18
  const label = isRenewal ? 'Renewed subscriptions' : 'New subscriptions'

  return (
    <div className="folio-docs-stack">
      <Segmented
        options={WAFFLE_OPTIONS}
        value={scenario}
        onChange={setScenario}
        ariaLabel="Waffle scenario"
      />
      <ChartFigure
        fig="Fig. 07"
        caption={
          isRenewal
            ? 'Renewed subscriptions out of 100'
            : 'New subscriptions out of 100'
        }
        source="Source: Folio sample data"
        table={{
          columns: [
            { key: 'state', header: 'Cell state' },
            { key: 'count', header: 'Count', align: 'num' },
          ],
          rows: [
            { state: 'Filled', count: filled },
            { state: 'Hatched', count: hatched },
            { state: 'Empty', count: 100 - filled - hatched },
          ],
        }}
      >
        <WaffleLattice
          filled={filled}
          hatched={hatched}
          total={100}
          label={label}
        />
      </ChartFigure>
    </div>
  )
}

const LIKERT_ROWS: readonly LikertRow[] = [
  { id: 'speed', label: 'Site speed', sd: 2, d: 5, n: 8, a: 24, sa: 18 },
  { id: 'coverage', label: 'News coverage', sd: 4, d: 7, n: 10, a: 21, sa: 15 },
  { id: 'audio', label: 'Audio quality', sd: 3, d: 6, n: 12, a: 19, sa: 17 },
  { id: 'apps', label: 'Mobile apps', sd: 5, d: 8, n: 9, a: 20, sa: 14 },
]

const LIKERT_FIGURE_TABLE: FigureTable = {
  columns: [
    { key: 'statement', header: 'Statement' },
    { key: 'sd', header: 'SD', align: 'num' },
    { key: 'd', header: 'D', align: 'num' },
    { key: 'n', header: 'N', align: 'num' },
    { key: 'a', header: 'A', align: 'num' },
    { key: 'sa', header: 'SA', align: 'num' },
  ],
  rows: LIKERT_ROWS.map((row) => ({
    statement: row.label,
    sd: row.sd,
    d: row.d,
    n: row.n,
    a: row.a,
    sa: row.sa,
  })),
}

function LikertBarsDemo() {
  return (
    <ChartFigure
      fig="Fig. 08"
      caption="Reader survey agreement"
      source="Source: Folio sample data"
      table={LIKERT_FIGURE_TABLE}
    >
      <LikertBars title="Reader survey" rows={LIKERT_ROWS} />
    </ChartFigure>
  )
}

const SCROLL_POINTS = [
  { label: '2021', value: 0.6 },
  { label: '2022', value: 0.8 },
  { label: '2023', value: 1.0 },
  { label: '2024', value: 1.2 },
  { label: '2025', value: 1.4 },
]

const SCROLL_MILESTONES = [
  {
    id: 'paywall',
    label: 'Paywall launch',
    value: 0.6,
    detail: 'Metered paywall goes live across news and analysis.',
  },
  {
    id: 'app',
    label: 'Mobile app',
    value: 1.0,
    detail: 'The daily edition arrives on mobile with offline reading.',
  },
  {
    id: 'audio',
    label: 'Audio bundle',
    value: 1.4,
    detail: 'Subscriptions start including narrated articles.',
  },
]

const SCROLL_LINE_FIGURE_TABLE: FigureTable = {
  columns: [
    { key: 'year', header: 'Year' },
    { key: 'subscribers', header: 'Subscribers (millions)', align: 'num' },
  ],
  rows: SCROLL_POINTS.map((point) => ({
    year: point.label,
    subscribers: point.value,
  })),
}

function ScrollLineChartDemo() {
  return (
    <ChartFigure
      fig="Fig. 09"
      caption="Digital subscribers, 2021–2025"
      source="Source: Folio sample data"
      table={SCROLL_LINE_FIGURE_TABLE}
    >
      <ScrollLineChart
        title="Digital subscribers, millions"
        points={SCROLL_POINTS}
        milestones={SCROLL_MILESTONES}
      />
    </ChartFigure>
  )
}

const SCROLLY_LABELS = ['2021', '2022', '2023', '2024'] as const

const SCROLLY_SERIES: readonly ScrollyStackedSeries[] = [
  { key: 'print', label: 'Print', series: 'a', values: [52, 48, 44, 38] },
  { key: 'digital', label: 'Digital', series: 'b', values: [30, 34, 39, 44] },
  { key: 'audio', label: 'Audio', series: 'c', values: [8, 10, 12, 15] },
]

const SCROLLY_STEPS: readonly ScrollyStackedStep[] = [
  {
    id: 'print',
    title: 'Print still leads',
    seriesKey: 'print',
    body: 'Print remains the largest single channel even as its share declines year over year.',
  },
  {
    id: 'digital',
    title: 'Digital keeps growing',
    seriesKey: 'digital',
    body: 'Digital subscriptions compound each year and approach print by 2024.',
  },
  {
    id: 'audio',
    title: 'Audio finds a niche',
    seriesKey: 'audio',
    body: 'Narrated articles add a small but steady share of total revenue.',
  },
  {
    id: 'total',
    title: 'Total revenue grows',
    body: 'Every channel contributes to a larger total than the year before.',
  },
]

const SCROLLY_FIGURE_TABLE: FigureTable = {
  columns: [
    { key: 'year', header: 'Year' },
    { key: 'print', header: 'Print', align: 'num' },
    { key: 'digital', header: 'Digital', align: 'num' },
    { key: 'audio', header: 'Audio', align: 'num' },
  ],
  rows: SCROLLY_LABELS.map((year, index) => ({
    year,
    print: SCROLLY_SERIES[0].values[index],
    digital: SCROLLY_SERIES[1].values[index],
    audio: SCROLLY_SERIES[2].values[index],
  })),
}

function ScrollyStackedColumnsDemo() {
  return (
    <ChartFigure
      fig="Fig. 10"
      caption="Revenue mix over time"
      source="Source: Folio sample data"
      table={SCROLLY_FIGURE_TABLE}
    >
      <ScrollyStackedColumns
        title="Revenue mix over time"
        labels={SCROLLY_LABELS}
        series={SCROLLY_SERIES}
        steps={SCROLLY_STEPS}
      />
    </ChartFigure>
  )
}

const SCATTER_POINTS: readonly ScatterPoint[] = [
  { id: 'acme', label: 'Acme', x: 3, y: 62, category: 'Enterprise' },
  { id: 'atlas', label: 'Atlas', x: 9, y: 86, category: 'Enterprise' },
  { id: 'arbor', label: 'Arbor', x: 5, y: 71, category: 'Enterprise' },
  { id: 'north', label: 'North', x: 5, y: 74, category: 'SMB' },
  { id: 'pine', label: 'Pine', x: 2, y: 55, category: 'SMB' },
  { id: 'fern', label: 'Fern', x: 7, y: 68, category: 'SMB' },
  { id: 'civic', label: 'Civic', x: 7, y: 58, category: 'Public' },
  { id: 'harbor', label: 'Harbor', x: 4, y: 49, category: 'Public' },
  { id: 'metro', label: 'Metro', x: 8, y: 63, category: 'Public' },
  { id: 'beacon', label: 'Beacon', x: 1, y: 44, category: 'Public' },
]

const SCATTER_CATEGORIES = ['Enterprise', 'SMB', 'Public'] as const

const SCATTER_FIGURE_TABLE: FigureTable = {
  columns: [
    { key: 'company', header: 'Company' },
    { key: 'category', header: 'Category' },
    { key: 'retention', header: 'Retention', align: 'num' },
    { key: 'nps', header: 'NPS', align: 'num' },
  ],
  rows: SCATTER_POINTS.map((point) => ({
    company: point.label ?? point.id,
    category: point.category,
    retention: point.x,
    nps: point.y,
  })),
}

function ScatterPlotDemo() {
  return (
    <ChartFigure
      fig="Fig. 11"
      caption="Retention vs NPS by segment"
      source="Source: Folio sample data"
      table={SCATTER_FIGURE_TABLE}
    >
      <ScatterPlot
        title="Retention vs NPS"
        categories={SCATTER_CATEGORIES}
        points={SCATTER_POINTS}
        showTrend
      />
    </ChartFigure>
  )
}

const DEMO_ENTRIES = {
  overview: OverviewDemo,
  theme: ThemeDemo,
  button: ButtonDemo,
  segmented: SegmentedDemo,
  'text-input': TextInputDemo,
  badge: BadgeDemo,
  tooltip: TooltipDemo,
  dialog: DialogDemo,
  drawer: DrawerDemo,
  'theme-panel': ThemePanelDemo,
  'masthead-band': MastheadBandDemo,
  'kpi-strip': KpiStripDemo,
  'grid-overlay': GridOverlayDemo,
  'data-table': DataTableDemo,
  'data-index-table': DataIndexTableDemo,
  'chart-figure': ChartFigureDemo,
  'unit-matrix': UnitMatrixDemo,
  'stacked-bar-chart': StackedBarChartDemo,
  'dumbbell-chart': DumbbellChartDemo,
  'rotated-bars-stage': RotatedBarsStageDemo,
  heatmap: HeatmapDemo,
  'waffle-lattice': WaffleLatticeDemo,
  'likert-bars': LikertBarsDemo,
  'scroll-line-chart': ScrollLineChartDemo,
  'scrolly-stacked-columns': ScrollyStackedColumnsDemo,
  'scatter-plot': ScatterPlotDemo,
} satisfies Record<PageId, ComponentType>

export const DEMOS: Record<PageId, ComponentType> = DEMO_ENTRIES
