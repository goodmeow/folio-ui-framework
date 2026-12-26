import { PAGE_PROPS } from './page-props'

export type PageGroupId = 'start' | 'primitives' | 'overlays' | 'data' | 'charts'

export interface PageProp {
  name: string
  type: string
  defaultValue?: string
  description: string
}

export interface PageMeta {
  id: PageId
  title: string
  group: PageGroupId
  description: string
  snippet: string
  accessibility: string
  props: readonly PageProp[]
}

export interface PageGroup {
  id: PageGroupId
  label: string
  pages: readonly PageMeta[]
}

const PAGE_LIST = [
  {
    id: 'overview',
    title: 'Overview',
    group: 'start',
    description:
      'Folio is an editorial data and dashboard system: seven WCAG AA themes, sharp hairline structure, and accessible React primitives and charts.',
    snippet: `import { Badge, Button, KpiStrip, Page, Spread, ThemeProvider } from '@goodmeow-prj/folio-ui-prj'
import '@goodmeow-prj/folio-ui-prj/styles.css'
import '@goodmeow-prj/folio-ui-prj/base.css'

export function App() {
  return (
    <ThemeProvider>
      <Spread spined>
        <Page side="left">
          <Badge variant="band">Folio 001</Badge>
          <Button variant="solid">Publish edition</Button>
        </Page>
      </Spread>
    </ThemeProvider>
  )
}`,
    accessibility:
      'The docs shell uses a fixed MastheadBand with labelled pager controls and a skip link, and every demo keeps visible focus rings from base.css.',
  },
  {
    id: 'theme',
    title: 'Themes',
    group: 'start',
    description:
      'Seven print-inspired themes switch live through ThemeProvider and persist to localStorage under folio-theme.',
    snippet: `import { Button, ThemeProvider, useTheme } from '@goodmeow-prj/folio-ui-prj'

function ThemeList() {
  const { theme, themes, setTheme } = useTheme()
  return themes.map((item) => (
    <Button
      key={item.id}
      variant={item.id === theme ? 'solid' : 'outline'}
      onClick={() => setTheme(item.id)}
    >
      {item.label}
    </Button>
  ))
}`,
    accessibility:
      'Theme changes update data-theme, persist to localStorage, and fall back to prefers-color-scheme when no saved choice exists.',
  },
  {
    id: 'button',
    title: 'Button',
    group: 'primitives',
    description:
      'Sharp-cornered action buttons in solid, outline, and ghost variants with three sizes and a loading state.',
    snippet: `import { Button } from '@goodmeow-prj/folio-ui-prj'

<Button variant="solid" size="md" onClick={publish}>
  Publish edition
</Button>
<Button variant="outline" loading>
  Saving…
</Button>`,
    accessibility:
      'Loading sets aria-busy and disables the button; keep a visible text label rather than relying on color or icons alone.',
  },
  {
    id: 'segmented',
    title: 'Segmented',
    group: 'primitives',
    description:
      'A single-choice segmented control with roving focus, controlled or uncontrolled selection, and disabled options.',
    snippet: `import { Segmented } from '@goodmeow-prj/folio-ui-prj'

const [format, setFormat] = useState('print')

<Segmented
  ariaLabel="Edition format"
  value={format}
  onChange={setFormat}
  options={[
    { value: 'print', label: 'Print' },
    { value: 'web', label: 'Web' },
    { value: 'audio', label: 'Audio' },
  ]}
/>`,
    accessibility:
      'Buttons use aria-pressed for state and roving tabindex; Arrow keys, Home, and End move between enabled options.',
  },
  {
    id: 'text-input',
    title: 'TextInput',
    group: 'primitives',
    description:
      'A labelled text field with optional hint and error messaging that wires its own accessibility attributes.',
    snippet: `import { TextInput } from '@goodmeow-prj/folio-ui-prj'

<TextInput
  label="Reader name"
  hint="Shown on the letters page."
  value={name}
  onChange={(event) => setName(event.target.value)}
/>
<TextInput label="Email" error="Enter a complete email address." />`,
    accessibility:
      'Labels are linked with htmlFor, hint and error text through aria-describedby, and invalid fields set aria-invalid.',
  },
  {
    id: 'badge',
    title: 'Badge',
    group: 'primitives',
    description:
      'Compact editorial labels for gifts, subscriptions, follows, sharing, joining, and folio metadata.',
    snippet: `import { Badge } from '@goodmeow-prj/folio-ui-prj'

<Badge variant="gift">Gift</Badge>
<Badge variant="sub">Subscriber</Badge>
<Badge variant="follow">Follow</Badge>
<Badge variant="share">Share</Badge>
<Badge variant="join">Join</Badge>
<Badge variant="band">Folio 001</Badge>`,
    accessibility:
      'Badges are inline text rather than controls, and each variant keeps a readable label so color is never the only meaning.',
  },
  {
    id: 'tooltip',
    title: 'Tooltip',
    group: 'primitives',
    description:
      'A sharp hover and focus tooltip with four placements that follows its trigger and closes on Escape.',
    snippet: `import { Button, Tooltip } from '@goodmeow-prj/folio-ui-prj'

<Tooltip
  placement="top"
  content={<span>Seven WCAG AA themes, persisted locally.</span>}
>
  <Button variant="outline">Theme details</Button>
</Tooltip>`,
    accessibility:
      'Shows on hover and focus, dismisses on blur and Escape, and links the tooltip through aria-describedby.',
  },
  {
    id: 'dialog',
    title: 'Dialog',
    group: 'overlays',
    description:
      'A native modal dialog with a title, scrollable body, optional footer, focus trap, and Escape or backdrop dismissal.',
    snippet: `import { Button, Dialog } from '@goodmeow-prj/folio-ui-prj'

<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="Publish this edition?"
  footer={
    <>
      <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
      <Button onClick={() => setOpen(false)}>Publish</Button>
    </>
  }
>
  <p>This sends the current draft to the morning edition.</p>
</Dialog>`,
    accessibility:
      'Uses a native modal dialog with a focus trap, labels itself with the title, and closes on Escape or the backdrop.',
  },
  {
    id: 'drawer',
    title: 'Drawer',
    group: 'overlays',
    description:
      'A right-anchored modal drawer sharing the dialog focus trap and Escape or backdrop dismissal for notes and side panels.',
    snippet: `import { Button, Drawer } from '@goodmeow-prj/folio-ui-prj'

<Drawer
  open={open}
  onClose={() => setOpen(false)}
  title="Reader notes"
  footer={<Button variant="outline" onClick={() => setOpen(false)}>Close</Button>}
>
  <p>Notes stay on this device until the next sync.</p>
</Drawer>`,
    accessibility:
      'Uses a native modal dialog anchored right with a focus trap, labelled title, and Escape or backdrop dismissal.',
  },
  {
    id: 'theme-panel',
    title: 'ThemePanel',
    group: 'overlays',
    description:
      'A slide-over panel with miniature previews and radio controls for all seven Folio themes.',
    snippet: `import { Button, ThemePanel } from '@goodmeow-prj/folio-ui-prj'

const [open, setOpen] = useState(false)

<Button onClick={() => setOpen(true)}>Choose theme</Button>
<ThemePanel open={open} onClose={() => setOpen(false)} />`,
    accessibility:
      'Radio buttons in a labelled radiogroup switch themes inside a native dialog that traps focus and closes on Escape.',
  },
  {
    id: 'masthead-band',
    title: 'MastheadBand',
    group: 'overlays',
    description:
      'A fixed editorial masthead with folio number, running title, logotype, numbered section pager, action button, and scroll progress.',
    snippet: `import { MastheadBand } from '@goodmeow-prj/folio-ui-prj'

<MastheadBand
  folio="001"
  title="Morning Edition"
  logo={<span>folio | Demo</span>}
  sections={[
    { id: 'opening', label: 'Opening' },
    { id: 'markets', label: 'Markets' },
  ]}
  activeSection={active}
  onNavigate={setActive}
  actionLabel="Subscribe"
  onAction={subscribe}
/>`,
    accessibility:
      'Banner landmark with numbered pager buttons, aria-current on the active section, and a compact dropdown under 768px.',
  },
  {
    id: 'kpi-strip',
    title: 'KpiStrip',
    group: 'overlays',
    description:
      'A bordered key figure strip that lays out one to four equal columns with large tabular numerals, captions, deltas, and notes.',
    snippet: `import { KpiStrip } from '@goodmeow-prj/folio-ui-prj'

<KpiStrip
  items={[
    { label: 'Paid subscribers', value: '1.4M', delta: '+8.2%', note: 'Year over year' },
    { label: 'Renewal rate', value: '72%', delta: '+3.1 pts' },
    { label: 'Digital share', value: '44%', note: 'Of total revenue' },
    { label: 'Editions shipped', value: '312', note: 'This quarter' },
  ]}
/>`,
    accessibility:
      'Cells remain readable in DOM order without relying on layout, and figures use tabular lining numerals.',
  },
  {
    id: 'grid-overlay',
    title: 'GridOverlay',
    group: 'overlays',
    description:
      'A decorative 12-column editorial grid overlay toggled by the caller for layout debugging.',
    snippet: `import { GridOverlay } from '@goodmeow-prj/folio-ui-prj'

const [visible, setVisible] = useState(false)

<GridOverlay visible={visible} />`,
    accessibility:
      'Purely decorative: aria-hidden, pointer-events none, and never the only way to perceive or understand layout.',
  },
  {
    id: 'data-table',
    title: 'DataTable',
    group: 'data',
    description:
      'A semantic sortable table with typed columns, custom cell rendering, numeric alignment, caption, and aria-sort headers.',
    snippet: `import { Badge, DataTable, type DataTableColumn } from '@goodmeow-prj/folio-ui-prj'

const columns: readonly DataTableColumn<RegionRow>[] = [
  { key: 'region', header: 'Region', sortable: true },
  { key: 'revenue', header: 'Revenue', align: 'num', sortable: true, render: (row) => '$' + row.revenue + 'k' },
  { key: 'status', header: 'Status', render: (row) => <Badge variant="band">{row.status}</Badge> },
]

<DataTable
  columns={columns}
  rows={rows}
  rowKey={(row) => row.id}
  caption="Regional revenue"
  defaultSort={{ key: 'revenue', direction: 'desc' }}
/>`,
    accessibility:
      'The caption names the table, sortable headers set aria-sort, and sort buttons include hidden Sort by text.',
  },
  {
    id: 'data-index-table',
    title: 'DataIndexTable',
    group: 'data',
    description:
      'An indexed table with debounced search, toggleable filter chips, sortable headers, inline bar meters, sparklines, CSV export, and a bounded scroll area with a sticky header.',
    snippet: `import { DataIndexTable, type DataIndexColumn, type DataIndexFilter } from '@goodmeow-prj/folio-ui-prj'

const columns: readonly DataIndexColumn<IndexRow>[] = [
  { key: 'region', header: 'Region', sortValue: (row) => row.region, searchValue: (row) => row.region },
  { key: 'share', header: 'Share', barValue: (row) => row.share },
  { key: 'trend', header: 'Trend', sparklineValues: (row) => row.trend },
]

const filters: readonly DataIndexFilter<IndexRow>[] = [
  { id: 'open', label: 'Open', test: (row) => row.status === 'Open' },
]

<DataIndexTable
  columns={columns}
  rows={rows}
  rowKey={(row) => row.id}
  caption="Regional index"
  filters={filters}
  csvFilename="folio-regions.csv"
/>`,
    accessibility:
      'The search field has an accessible name, filter buttons expose aria-pressed, the header stays sticky inside the bounded scroll area, and CSV export follows the active filters.',
  },
  {
    id: 'chart-figure',
    title: 'ChartFigure',
    group: 'data',
    description:
      'A figure frame that pairs any Folio chart with an editorial caption, source credit, and an expandable synced data table.',
    snippet: `import { ChartFigure, StackedBarChart } from '@goodmeow-prj/folio-ui-prj'

<ChartFigure
  fig="Fig. 01"
  caption="Revenue mix by quarter"
  source="Source: Folio sample data"
  table={{ columns, rows }}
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
</ChartFigure>`,
    accessibility:
      'The last-child caption, source credit, and Show/Hide data table toggle expose the same values in an expandable, captioned semantic table.',
  },
  {
    id: 'unit-matrix',
    title: 'UnitMatrix',
    group: 'charts',
    description:
      'A responsive unit-square matrix with optional group filters, keyboard-selectable cells, and custom value formatting.',
    snippet: `import { UnitMatrix, type UnitMatrixItem } from '@goodmeow-prj/folio-ui-prj'

const items: readonly UnitMatrixItem[] = [
  { id: 'press', label: 'Press', value: 82, group: 'Print' },
  { id: 'web', label: 'Web', value: 64, group: 'Digital' },
  { id: 'audio', label: 'Audio', value: 38, group: 'Audio' },
]

<UnitMatrix
  items={items}
  groups={['Print', 'Digital', 'Audio']}
  title="Audience by channel"
  valueFormat={(value) => value + '%'}
  onSelect={(item) => setSelected(item.label)}
/>`,
    accessibility:
      'Each rect is a focusable button with a label and value; Enter and Space select it, and group filters use aria-pressed.',
  },
  {
    id: 'stacked-bar-chart',
    title: 'StackedBarChart',
    group: 'charts',
    description:
      'A horizontal 100% stacked bar with three series classes, focusable segments, and a legend of series chips.',
    snippet: `import { StackedBarChart } from '@goodmeow-prj/folio-ui-prj'

<StackedBarChart
  title="Revenue mix"
  format={(value) => value + '%'}
  segments={[
    { key: 'print', label: 'Print', value: 54, series: 'a' },
    { key: 'digital', label: 'Digital', value: 32, series: 'b' },
    { key: 'audio', label: 'Audio', value: 14, series: 'c' },
  ]}
/>`,
    accessibility:
      'Segments are focusable with labels such as Print: 54, the legend repeats every label, and focus announces values politely.',
  },
  {
    id: 'dumbbell-chart',
    title: 'DumbbellChart',
    group: 'charts',
    description:
      'A baseline-to-latest comparison chart with up and down connectors, sortable rows, and formatted values.',
    snippet: `import { DumbbellChart } from '@goodmeow-prj/folio-ui-prj'

<DumbbellChart
  title="Renewal rate, 2023 vs 2026"
  format={(value) => value + '%'}
  rows={[
    { id: 'weekly', label: 'Weekly', baseline: 48, latest: 61 },
    { id: 'monthly', label: 'Monthly', baseline: 55, latest: 66 },
    { id: 'annual', label: 'Annual', baseline: 71, latest: 69 },
  ]}
/>`,
    accessibility:
      'Sort controls are buttons with aria-pressed, and each row exposes its baseline and latest values in text and title.',
  },
  {
    id: 'rotated-bars-stage',
    title: 'RotatedBarsStage',
    group: 'charts',
    description:
      'Oversized vertical bars with rotated clipped numerals and a dual-layer contrast inversion across the bar edge.',
    snippet: `import { RotatedBarsStage } from '@goodmeow-prj/folio-ui-prj'

<RotatedBarsStage
  title="Channel share"
  max={100}
  onSelect={(item) => setSelected(item.label)}
  items={[
    { id: 'print', label: 'Print', value: 54, series: 'a' },
    { id: 'digital', label: 'Digital', value: 34, series: 'b' },
    { id: 'audio', label: 'Audio', value: 12, series: 'c' },
  ]}
/>`,
    accessibility:
      'Each bar is a real button with its label and value, operable by click and keyboard, and numerals stay high-contrast while clipped.',
  },
  {
    id: 'heatmap',
    title: 'Heatmap',
    group: 'charts',
    description:
      'A sortable semantic heatmap table with a six-step violet ramp, crosshair dimming, threshold slider, and 2D arrow-key navigation.',
    snippet: `import { Heatmap } from '@goodmeow-prj/folio-ui-prj'

<Heatmap
  title="Engagement by slot"
  rows={['Mon', 'Tue', 'Wed', 'Thu']}
  columns={['09:00', '12:00', '15:00', '18:00']}
  values={[
    [12, 18, 24, 30],
    [14, 22, 28, 26],
    [16, 25, 34, 29],
    [10, 17, 21, 33],
  ]}
  min={0}
  max={40}
  threshold={threshold}
  onThresholdChange={setThreshold}
/>`,
    accessibility:
      'A semantic table grid with 2D arrow-key navigation, Home and End, sortable headers, a threshold slider, and live announcements.',
  },
  {
    id: 'waffle-lattice',
    title: 'WaffleLattice',
    group: 'charts',
    description:
      'An adaptive column-major waffle lattice that grows from a near-square grid up to 10 columns and 1000 cells, with solid filled, 45-degree hatched, and outlined remaining cells.',
    snippet: `import { WaffleLattice } from '@goodmeow-prj/folio-ui-prj'

<WaffleLattice
  filled={72}
  hatched={11}
  total={100}
  label="Renewed subscriptions"
/>`,
    accessibility:
      'The SVG exposes role img with a summary title, is keyboard-focusable, and filled, hatched, and empty counts are described in text.',
  },
  {
    id: 'likert-bars',
    title: 'LikertBars',
    group: 'charts',
    description:
      'Diverging five-point Likert rows centred on neutral, with agreement sorting, a compact response-scale legend, and series-tinted segments.',
    snippet: `import { LikertBars, type LikertRow } from '@goodmeow-prj/folio-ui-prj'

const rows: readonly LikertRow[] = [
  { id: 'speed', label: 'Site speed', sd: 2, d: 5, n: 8, a: 24, sa: 18 },
  { id: 'coverage', label: 'News coverage', sd: 4, d: 7, n: 10, a: 21, sa: 15 },
]

<LikertBars title="Reader survey" rows={rows} />`,
    accessibility:
      'Sort buttons use aria-pressed, a labelled response-scale legend decodes SD–SA, and every row lists its five counts as text and in its accessible name.',
  },
  {
    id: 'scroll-line-chart',
    title: 'ScrollLineChart',
    group: 'charts',
    description:
      'A responsive line chart paired with keyboard-operable milestone buttons that reveal detail for each selected point.',
    snippet: `import { ScrollLineChart } from '@goodmeow-prj/folio-ui-prj'

<ScrollLineChart
  title="Digital subscribers, millions"
  points={[
    { label: '2021', value: 0.6 },
    { label: '2022', value: 0.8 },
    { label: '2023', value: 1.0 },
    { label: '2024', value: 1.2 },
    { label: '2025', value: 1.4 },
  ]}
  milestones={[
    { id: 'paywall', label: 'Paywall launch', value: 0.6, detail: 'Metered paywall goes live.' },
    { id: 'app', label: 'Mobile app', value: 1.0, detail: 'Daily edition arrives on mobile.' },
    { id: 'audio', label: 'Audio bundle', value: 1.4, detail: 'Subscriptions include narrated articles.' },
  ]}
/>`,
    accessibility:
      'Milestones form a roving-tabindex button group with Arrow, Home, and End keys; selections are announced and repeated in a detail panel.',
  },
  {
    id: 'scrolly-stacked-columns',
    title: 'ScrollyStackedColumns',
    group: 'charts',
    description:
      'Stacked columns with narrative steps that highlight one series, plus legend toggles and absolute versus share modes.',
    snippet: `import { ScrollyStackedColumns } from '@goodmeow-prj/folio-ui-prj'

<ScrollyStackedColumns
  title="Revenue mix over time"
  labels={['2021', '2022', '2023', '2024']}
  series={[
    { key: 'print', label: 'Print', series: 'a', values: [52, 48, 44, 38] },
    { key: 'digital', label: 'Digital', series: 'b', values: [30, 34, 39, 44] },
    { key: 'audio', label: 'Audio', series: 'c', values: [8, 10, 12, 15] },
  ]}
  steps={[
    { id: 'print', title: 'Print still leads', seriesKey: 'print', body: 'Print remains the largest channel.' },
    { id: 'digital', title: 'Digital keeps growing', seriesKey: 'digital', body: 'Digital subscriptions compound each year.' },
  ]}
/>`,
    accessibility:
      'Steps are buttons with aria-pressed, legend chips toggle series while keeping at least one visible, and the scale mode uses Segmented.',
  },
  {
    id: 'scatter-plot',
    title: 'ScatterPlot',
    group: 'charts',
    description:
      'A multi-shape scatter plot with category encoding, minimum-value filtering, trend toggle, and live OLS regression stats.',
    snippet: `import { ScatterPlot } from '@goodmeow-prj/folio-ui-prj'

<ScatterPlot
  title="Retention vs NPS"
  categories={['Enterprise', 'SMB', 'Public']}
  showTrend
  points={[
    { id: 'acme', label: 'Acme', x: 3, y: 62, category: 'Enterprise' },
    { id: 'north', label: 'North', x: 5, y: 74, category: 'SMB' },
    { id: 'civic', label: 'Civic', x: 7, y: 58, category: 'Public' },
    { id: 'atlas', label: 'Atlas', x: 9, y: 86, category: 'Enterprise' },
  ]}
/>`,
    accessibility:
      'Points and category chips are keyboard reachable with 2D navigation, and OLS statistics and point values are announced.',
  },
  {
    id: 'rating-scale',
    title: 'RatingScale',
    group: 'data',
    description:
      'A four-quarter Harvey-ball rating scale with whole, quarter, half, and three-quarter marks, clamping, and a text alternative.',
    snippet: `import { RatingScale } from '@goodmeow-prj/folio-ui-prj'

<RatingScale value={3.5} label="Control maturity" showValue />
<RatingScale value={2} max={5} label="Evidence quality" />`,
    accessibility:
      'The scale exposes one role="img" name such as "Control maturity: 3.5 of 4"; marks are decorative and every level differs by filled quarter, not only by color.',
  },
  {
    id: 'status-cell',
    title: 'StatusCell & TrendCell',
    group: 'data',
    description:
      'Compact table-cell helpers for qualitative status marks and numeric trend deltas, with shape and arrow cues in addition to tone.',
    snippet: `import { StatusCell, TrendCell } from '@goodmeow-prj/folio-ui-prj'

<StatusCell tone="positive">Approved</StatusCell>
<StatusCell tone="negative">Exception noted</StatusCell>
<TrendCell value={8.2} />
<TrendCell value={4} invert />
<TrendCell value={-3.1} format={(value) => value + ' pts'} />`,
    accessibility:
      'StatusCell keeps its visible label beside a decorative mark; TrendCell announces direction and whether the movement is favorable or unfavorable, including inverted metrics.',
  },
  {
    id: 'variance-table',
    title: 'VarianceTable',
    group: 'data',
    description:
      'A statement-style table that computes variance and variance percent against a comparison column, with indentation, totals, notes, and favorable/unfavorable tones.',
    snippet: `import { VarianceTable, type VarianceTableRow } from '@goodmeow-prj/folio-ui-prj'

const rows: readonly VarianceTableRow[] = [
  { id: 'revenue', label: 'Revenue', actual: 1200, comparison: 1000, note: 'Higher volume' },
  { id: 'costs', label: 'Operating costs', actual: 420, comparison: 400, higherIsBetter: false },
  { id: 'profit', label: 'Gross profit', actual: 780, comparison: 600, total: true },
]

<VarianceTable
  caption="Budget vs actual"
  rows={rows}
  actualLabel="Actual"
  comparisonLabel="Budget"
  format={(value) => value === null ? '—' : '$' + value.toLocaleString('en-US')}
/>`,
    accessibility:
      'Row labels are scoped row headers, numeric cells align right with tabular numerals, and each delta includes hidden favorable/unfavorable text so color is never the only signal.',
  },
  {
    id: 'bullet-chart',
    title: 'BulletChart',
    group: 'data',
    description:
      'A horizontal KPI bullet chart with qualitative ranges, an actual value bar, and a target marker, scaled per item or to an explicit maximum.',
    snippet: `import { BulletChart } from '@goodmeow-prj/folio-ui-prj'

<BulletChart
  title="KPI performance"
  items={[
    { id: 'revenue', label: 'Revenue', value: 120, target: 100, max: 200,
      ranges: [{ to: 80, tone: 'low' }, { to: 160, tone: 'mid' }, { to: 200, tone: 'high' }] },
    { id: 'margin', label: 'Margin', value: 0.32, target: 0.4,
      ranges: [{ to: 0.5 }] },
  ]}
  format={(value) => value <= 1 ? Math.round(value * 100) + '%' : String(value)}
/>`,
    accessibility:
      'Each row is an image with an accessible name containing the label, actual value, and target; the visual bar, target line, and ranges are hidden from assistive tech.',
  },
  {
    id: 'waterfall-chart',
    title: 'WaterfallChart',
    group: 'charts',
    description:
      'A bridge chart for cumulative deltas and totals with connectors, formatted labels, and keyboard-navigable bars.',
    snippet: `import { WaterfallChart } from '@goodmeow-prj/folio-ui-prj'

<WaterfallChart
  title="Profit bridge"
  format={(value) => '$' + value + 'M'}
  items={[
    { id: 'revenue', label: 'Revenue', value: 120 },
    { id: 'costs', label: 'Costs', value: -40 },
    { id: 'other', label: 'Other income', value: 20 },
    { id: 'profit', label: 'Profit', value: 100, kind: 'total' },
  ]}
/>`,
    accessibility: 'Bars are keyboard focusable with Arrow, Home, and End navigation, announce their label and value, and each bar carries an aria-label.',
  },
  {
    id: 'line-chart',
    title: 'LineChart',
    group: 'charts',
    description:
      'A responsive multi-series line chart with null-value gaps, a legend, y-axis ticks, and keyboard-navigable point markers.',
    snippet: `import { LineChart } from '@goodmeow-prj/folio-ui-prj'

<LineChart
  title="Revenue mix"
  labels={['2022', '2023', '2024', '2025']}
  format={(value) => value + '%'}
  series={[
    { id: 'print', label: 'Print', values: [60, 58, 54, 50] },
    { id: 'digital', label: 'Digital', values: [20, 28, null, 44], tone: 'b' },
  ]}
/>`,
    accessibility: 'Every data point is a focusable image with series, label, and value in its name; Arrow, Home, and End move between points and Enter announces the value.',
  },
  {
    id: 'grouped-bar-chart',
    title: 'GroupedBarChart',
    group: 'charts',
    description:
      'A grouped vertical bar chart for comparing multiple series across categories, with negative values, legend chips, and keyboard-navigable bars.',
    snippet: `import { GroupedBarChart } from '@goodmeow-prj/folio-ui-prj'

<GroupedBarChart
  title="Actual vs budget"
  labels={['2024', '2025']}
  format={(value) => '$' + value + 'k'}
  series={[
    { id: 'actual', label: 'Actual', values: [80, 110] },
    { id: 'budget', label: 'Budget', values: [100, 90], tone: 'b' },
  ]}
/>`,
    accessibility: 'Each bar carries a series/category/value aria-label; Arrow, Home, and End navigate bars and Enter announces the focused value.',
  },
  {
    id: 'risk-matrix',
    title: 'RiskMatrix',
    group: 'charts',
    description:
      'A likelihood-by-impact risk matrix with configurable axes and maximum, labelled bubbles, and 2D keyboard navigation.',
    snippet: `import { RiskMatrix } from '@goodmeow-prj/folio-ui-prj'

<RiskMatrix
  title="Audit risk matrix"
  likelihoodLabel="Likelihood"
  impactLabel="Impact"
  max={5}
  items={[
    { id: 'vendor', label: 'Vendor concentration', likelihood: 4, impact: 5 },
    { id: 'legacy', label: 'Legacy access', likelihood: 2, impact: 4, tone: 'b' },
    { id: 'reporting', label: 'Reporting lag', likelihood: 5, impact: 1, tone: 'c' },
  ]}
/>`,
    accessibility: 'Marks are focusable images named with likelihood and impact values; arrow keys move in 2D between nearest marks and Home/End jump to the first or last.',
  },
] as const

export type PageId = (typeof PAGE_LIST)[number]['id']

export const PAGES: readonly PageMeta[] = PAGE_LIST.map((page) => ({
  ...page,
  props: PAGE_PROPS[page.id],
}))

export const PAGE_GROUPS: readonly PageGroup[] = [
  {
    id: 'start',
    label: 'Start',
    pages: PAGES.filter((page) => page.group === 'start'),
  },
  {
    id: 'primitives',
    label: 'Primitives',
    pages: PAGES.filter((page) => page.group === 'primitives'),
  },
  {
    id: 'overlays',
    label: 'Overlays & shell',
    pages: PAGES.filter((page) => page.group === 'overlays'),
  },
  {
    id: 'data',
    label: 'Data display',
    pages: PAGES.filter((page) => page.group === 'data'),
  },
  {
    id: 'charts',
    label: 'Charts',
    pages: PAGES.filter((page) => page.group === 'charts'),
  },
]

export function findPage(id: string): PageMeta | undefined {
  return PAGES.find((page) => page.id === id)
}

export function pageIdFromHash(hash: string): PageId {
  const candidate = hash.replace(/^#\/?/, '')
  return findPage(candidate)?.id ?? PAGE_LIST[0].id
}

export function pageKicker(page: PageMeta): string {
  const index = PAGE_LIST.findIndex((item) => item.id === page.id)
  const section = String(index + 1).padStart(2, '0')
  const group = PAGE_GROUPS.find((item) => item.id === page.group)
  return `Folio docs / ${group?.label ?? page.group} / ${section}`
}
