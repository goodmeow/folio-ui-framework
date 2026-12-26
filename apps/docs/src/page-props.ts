import type { PageId, PageProp } from './pages'

export const PAGE_PROPS = {
  overview: [
    {
      name: '@goodmeow-prj/folio-ui-prj',
      type: 'ESM package',
      description:
        'React components, theme helpers, chart archetypes, hooks, and utilities.',
    },
    {
      name: '@goodmeow-prj/folio-ui-prj/styles.css',
      type: 'CSS export',
      description:
        'Tokens, component styles, and chart styles; `.folio-` scoped with no global body rules.',
    },
    {
      name: '@goodmeow-prj/folio-ui-prj/tokens.css',
      type: 'CSS export',
      description: 'Design tokens and the seven theme definitions only.',
    },
    {
      name: '@goodmeow-prj/folio-ui-prj/base.css',
      type: 'CSS export',
      description:
        'Opt-in global page typography, focus ring, and reduced-motion rules.',
    },
  ],
  theme: [
    {
      name: 'ThemeProvider',
      type: '({ defaultTheme?: FolioThemeId; storageKey?: string; persist?: boolean; children: ReactNode }) => JSX.Element',
      defaultValue: "storageKey = 'folio-theme'",
      description:
        'Provides theme context, restores the saved or preferred theme on mount, persists explicit changes, and syncs external applyTheme() calls.',
    },
    {
      name: 'useTheme',
      type: '() => ThemeContextValue',
      description:
        'Returns `{ theme, setTheme, themes }`; must be used inside `ThemeProvider`.',
    },
    {
      name: 'FOLIO_THEMES',
      type: 'readonly FolioTheme[]',
      description:
        'All seven bundled themes with id, label, note, dark flag, and swatches.',
    },
    {
      name: 'FOLIO_THEME_IDS',
      type: 'readonly FolioThemeId[]',
      description: 'Allowlist of valid theme ids.',
    },
    {
      name: 'DEFAULT_FOLIO_THEME',
      type: 'FolioThemeId',
      defaultValue: "'lavender-press'",
      description: 'Light theme fallback when no saved choice exists.',
    },
    {
      name: 'DARK_FOLIO_THEME',
      type: 'FolioThemeId',
      defaultValue: "'night-edition'",
      description: 'Dark theme fallback for `prefers-color-scheme: dark`.',
    },
    {
      name: 'FOLIO_THEME_STORAGE_KEY',
      type: 'string',
      defaultValue: "'folio-theme'",
      description: 'localStorage key used to persist the active theme.',
    },
    {
      name: 'isFolioThemeId',
      type: '(value: unknown) => value is FolioThemeId',
      description: 'Type guard that checks a value against the theme allowlist.',
    },
    {
      name: 'resolveInitialTheme',
      type: '(saved?: string | null, prefersDark?: boolean) => FolioThemeId',
      description:
        'Returns the saved valid theme, otherwise the dark/light fallback.',
    },
    {
      name: 'applyTheme',
      type: '(themeId: string, options?: ApplyThemeOptions) => FolioThemeId',
      defaultValue: 'persist = true',
      description:
        'Validates the id, persists it, sets `data-theme` and `theme-color`, and dispatches `folio:themechange`.',
    },
    {
      name: 'getThemeInitScript',
      type: '(options?: ThemeInitScriptOptions) => string',
      description:
        'Returns the allowlisted zero-FOUC inline script that sets `data-theme` before first paint; options support `storageKey` and `defaultTheme`.',
    },
  ],
  button: [
    {
      name: 'variant',
      type: "'solid' | 'outline' | 'ghost'",
      defaultValue: "'solid'",
      description: 'Visual treatment of the button.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Control height, padding, and label size.',
    },
    {
      name: 'fullWidth',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Stretches the button to fill its container.',
    },
    {
      name: 'loading',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Sets `aria-busy`, disables the button, and shows a spinner.',
    },
    {
      name: 'type',
      type: "'button' | 'submit' | 'reset'",
      defaultValue: "'button'",
      description: 'Native button type; defaults to button to avoid accidental submits.',
    },
    {
      name: '...rest',
      type: 'ButtonHTMLAttributes<HTMLButtonElement>',
      description: 'Native button attributes and event handlers.',
    },
  ],
  segmented: [
    {
      name: 'options',
      type: 'readonly SegmentedOption<T>[]',
      description:
        'Enabled/disabled choices with `{ value, label, disabled? }`.',
    },
    {
      name: 'value',
      type: 'T',
      description: 'Controlled selected value.',
    },
    {
      name: 'defaultValue',
      type: 'T',
      description: 'Initial selected value when uncontrolled.',
    },
    {
      name: 'onChange',
      type: '(value: T) => void',
      description: 'Called when the selected option changes.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      description: 'Accessible group name; falls back to native `aria-label`.',
    },
    {
      name: '...rest',
      type: 'HTMLAttributes<HTMLDivElement>',
      description: 'Native div attributes and event handlers.',
    },
  ],
  'text-input': [
    {
      name: 'label',
      type: 'string',
      description: 'Visible field label linked with `htmlFor`.',
    },
    {
      name: 'hint',
      type: 'string',
      description: 'Optional helper text linked through `aria-describedby`.',
    },
    {
      name: 'error',
      type: 'string',
      description: 'Error text linked through `aria-describedby`; marks input invalid.',
    },
    {
      name: 'invalid',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Marks the field invalid even without an error message.',
    },
    {
      name: 'containerClassName',
      type: 'string',
      description: 'Class applied to the `.folio-field` wrapper.',
    },
    {
      name: '...rest',
      type: 'InputHTMLAttributes<HTMLInputElement>',
      description: 'Native input attributes, value, and event handlers.',
    },
  ],
  badge: [
    {
      name: 'variant',
      type: "'gift' | 'sub' | 'follow' | 'share' | 'join' | 'band'",
      defaultValue: "'follow'",
      description: 'Editorial label treatment and color pairing.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Short visible label text.',
    },
  ],
  tooltip: [
    {
      name: 'content',
      type: 'ReactNode',
      description: 'Tooltip body shown in the portal.',
    },
    {
      name: 'placement',
      type: "'top' | 'right' | 'bottom' | 'left'",
      defaultValue: "'top'",
      description: 'Preferred side relative to the trigger, clamped to viewport.',
    },
    {
      name: 'children',
      type: 'ReactElement',
      description: 'Single trigger element that receives `aria-describedby` while open.',
    },
    {
      name: '...rest',
      type: 'HTMLAttributes<HTMLSpanElement>',
      description: 'Native span attributes and pointer/focus handlers.',
    },
  ],
  dialog: [
    {
      name: 'open',
      type: 'boolean',
      description: 'Controls whether the native modal dialog is open.',
    },
    {
      name: 'onClose',
      type: '() => void',
      description: 'Called on Escape, backdrop dismiss, or native close.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Visible heading used to label the dialog via `aria-labelledby`.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Scrollable dialog body content.',
    },
    {
      name: 'footer',
      type: 'ReactNode',
      description: 'Optional footer actions row.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Extra class on the dialog element.',
    },
  ],
  drawer: [
    {
      name: 'open',
      type: 'boolean',
      description: 'Controls whether the right-anchored modal drawer is open.',
    },
    {
      name: 'onClose',
      type: '() => void',
      description: 'Called on Escape, backdrop dismiss, or native close.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Visible heading used to label the drawer via `aria-labelledby`.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Scrollable drawer body content.',
    },
    {
      name: 'footer',
      type: 'ReactNode',
      description: 'Optional footer actions row.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Extra class on the dialog element.',
    },
  ],
  'theme-panel': [
    {
      name: 'open',
      type: 'boolean',
      description: 'Controls whether the theme drawer is open.',
    },
    {
      name: 'onClose',
      type: '() => void',
      description: 'Called when the user dismisses the panel.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Extra class on the dialog element.',
    },
  ],
  'masthead-band': [
    {
      name: 'folio',
      type: 'string',
      description: 'Folio number shown at the left of the band.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Running title shown beside the folio number and in the center logo.',
    },
    {
      name: 'sections',
      type: 'readonly MastheadSection[]',
      defaultValue: '[]',
      description: 'Section links `{ id, label }` rendered as the pager.',
    },
    {
      name: 'activeSection',
      type: 'number',
      defaultValue: '0',
      description: 'Zero-based active section index.',
    },
    {
      name: 'onNavigate',
      type: '(index: number) => void',
      description: 'Called when a pager section is selected.',
    },
    {
      name: 'actionLabel',
      type: 'string',
      description: 'Label for the optional right-side action button.',
    },
    {
      name: 'onAction',
      type: '() => void',
      description: 'Called when the optional action button is activated.',
    },
    {
      name: 'logo',
      type: 'ReactNode',
      description: 'Center logotype, shown at desktop widths.',
    },
    {
      name: 'previewProgress',
      type: 'number',
      description: 'Overrides live scroll progress with a 0–1 value.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Extra class on the header element.',
    },
  ],
  'kpi-strip': [
    {
      name: 'items',
      type: 'readonly { label: string; value: ReactNode; delta?: ReactNode; note?: ReactNode }[]',
      description: 'Key figure cells rendered in an equal-width strip of up to four columns.',
    },
    {
      name: '...rest',
      type: 'HTMLAttributes<HTMLDivElement>',
      description: 'Native div attributes and event handlers.',
    },
  ],
  'grid-overlay': [
    {
      name: 'visible',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Renders the decorative 12-column overlay when true.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Extra class on the overlay element.',
    },
  ],
  'data-table': [
    {
      name: 'columns',
      type: 'readonly DataTableColumn<T>[]',
      description:
        'Column definitions with `key`, `header`, `render?`, `sortable?`, `sortValue?`, and `align?`.',
    },
    {
      name: 'rows',
      type: 'readonly T[]',
      description: 'Row records rendered in order or by active sort.',
    },
    {
      name: 'rowKey',
      type: '(row: T, index: number) => string | number',
      description: 'Stable key for each row.',
    },
    {
      name: 'caption',
      type: 'string',
      description: 'Visible caption naming the table.',
    },
    {
      name: 'emptyMessage',
      type: 'string',
      description: 'Text shown when there are no rows.',
    },
    {
      name: 'sort',
      type: 'DataTableSort',
      description: 'Controlled sort state `{ key, direction }`.',
    },
    {
      name: 'defaultSort',
      type: 'DataTableSort',
      description: 'Initial sort state when uncontrolled.',
    },
    {
      name: 'onSortChange',
      type: '(sort: DataTableSort) => void',
      description: 'Called with the next sort state.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Extra class on the table element.',
    },
  ],
  'data-index-table': [
    {
      name: 'columns',
      type: 'readonly DataIndexColumn<T>[]',
      description:
        'Column definitions with `key`, `header`, `render?`, `sortValue?`, `searchValue?`, `barValue?`, `sparklineValues?`, and `align?`.',
    },
    {
      name: 'rows',
      type: 'readonly T[]',
      description: 'Row records searched, filtered, and sorted in place.',
    },
    {
      name: 'rowKey',
      type: '(row: T, index: number) => string | number',
      description: 'Stable key for each row.',
    },
    {
      name: 'caption',
      type: 'string',
      description: 'Visible caption naming the table.',
    },
    {
      name: 'searchPlaceholder',
      type: 'string',
      description: 'Placeholder text for the debounced search field.',
    },
    {
      name: 'filters',
      type: 'readonly DataIndexFilter<T>[]',
      description: 'Toggleable filter chips `{ id, label, test }`.',
    },
    {
      name: 'csvFilename',
      type: 'string',
      description: 'Suggested filename for the CSV export download.',
    },
    {
      name: 'emptyMessage',
      type: 'string',
      description: 'Text shown when filters leave no rows.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Extra class on the table element.',
    },
  ],
  'chart-figure': [
    {
      name: 'fig',
      type: 'string',
      description: 'Figure number label such as `Fig. 01`.',
    },
    {
      name: 'caption',
      type: 'string',
      description: 'Editorial figure caption.',
    },
    {
      name: 'source',
      type: 'string',
      description: 'Optional source credit.',
    },
    {
      name: 'table',
      type: '{ columns: readonly ChartFigureColumn[]; rows: readonly Record<string, ReactNode>[] }',
      description:
        'Data exposed by the expandable table, which is named by a screen-reader-only caption.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Folio chart rendered inside the figure frame.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Extra class on the figure element.',
    },
  ],
  'unit-matrix': [
    {
      name: 'items',
      type: 'readonly UnitMatrixItem[]',
      description: 'Cells `{ id, label, value, group? }`.',
    },
    {
      name: 'groups',
      type: 'readonly string[]',
      description: 'Optional ordered group filter labels.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
    {
      name: 'valueFormat',
      type: '(value: number) => string',
      description: 'Formats displayed and announced values.',
    },
    {
      name: 'onSelect',
      type: '(item: UnitMatrixItem) => void',
      description: 'Called when a cell is selected by click or keyboard.',
    },
  ],
  'stacked-bar-chart': [
    {
      name: 'segments',
      type: 'readonly StackedBarSegment[]',
      description: 'Segments `{ key, label, value, series? }`.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
    {
      name: 'format',
      type: '(value: number) => string',
      description: 'Formats segment values in labels and legend.',
    },
  ],
  'dumbbell-chart': [
    {
      name: 'rows',
      type: 'readonly DumbbellRow[]',
      description: 'Rows `{ id, label, baseline, latest }`.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
    {
      name: 'format',
      type: '(value: number) => string',
      description: 'Formats baseline and latest values.',
    },
  ],
  'rotated-bars-stage': [
    {
      name: 'items',
      type: 'readonly RotatedBarItem[]',
      description: 'Bars `{ id, label, value, series? }`.',
    },
    {
      name: 'max',
      type: 'number',
      description: 'Upper bound used to scale bar heights.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
    {
      name: 'onSelect',
      type: '(item: { id: string; label: string; value: number }) => void',
      description: 'Called when a bar is selected by click or keyboard.',
    },
  ],
  heatmap: [
    {
      name: 'rows',
      type: 'readonly string[]',
      description: 'Row header labels.',
    },
    {
      name: 'columns',
      type: 'readonly string[]',
      description: 'Column header labels.',
    },
    {
      name: 'values',
      type: 'readonly (readonly number[])[]',
      description: 'Matrix values indexed by row then column.',
    },
    {
      name: 'min',
      type: 'number',
      description: 'Minimum value used for the color ramp.',
    },
    {
      name: 'max',
      type: 'number',
      description: 'Maximum value used for the color ramp.',
    },
    {
      name: 'threshold',
      type: 'number',
      description: 'Controlled threshold used to dim low cells.',
    },
    {
      name: 'onThresholdChange',
      type: '(value: number) => void',
      description: 'Called as the threshold slider moves.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
  ],
  'waffle-lattice': [
    {
      name: 'filled',
      type: 'number',
      description: 'Count of solid-filled cells out of `total`.',
    },
    {
      name: 'hatched',
      type: 'number',
      defaultValue: '0',
      description: 'Count of diagonally hatched cells.',
    },
    {
      name: 'total',
      type: 'number',
      defaultValue: '100',
      description: 'Total number of lattice cells (capped at 1000).',
    },
    {
      name: 'label',
      type: 'string',
      description: 'Accessible summary label for the graphic.',
    },
  ],
  'likert-bars': [
    {
      name: 'rows',
      type: 'readonly LikertRow[]',
      description:
        'Rows `{ id, label, sd, d, n, a, sa }` with five response counts.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
  ],
  'scroll-line-chart': [
    {
      name: 'points',
      type: 'readonly ScrollLinePoint[]',
      description: 'Line points `{ label, value }`.',
    },
    {
      name: 'milestones',
      type: 'readonly ScrollMilestone[]',
      defaultValue: '[]',
      description: 'Keyboard-selectable milestones `{ id, label, value, detail? }`.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
  ],
  'scrolly-stacked-columns': [
    {
      name: 'labels',
      type: 'readonly string[]',
      description: 'Category labels along the x-axis.',
    },
    {
      name: 'series',
      type: 'readonly ScrollyStackedSeries[]',
      description: 'Series `{ key, label, series?, values }`.',
    },
    {
      name: 'steps',
      type: 'readonly ScrollyStackedStep[]',
      description: 'Narrative steps `{ id, title, body, seriesKey? }`.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
  ],
  'scatter-plot': [
    {
      name: 'points',
      type: 'readonly ScatterPoint[]',
      description: 'Points `{ id, x, y, category, label? }`.',
    },
    {
      name: 'categories',
      type: 'readonly string[]',
      description: 'Ordered category list mapped to shapes and colors.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
    {
      name: 'showTrend',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows the OLS regression trend line and statistics.',
    },
  ],
  'rating-scale': [
    {
      name: 'value',
      type: 'number',
      description: 'Numeric rating, rounded to the nearest quarter and clamped to 0–max.',
    },
    {
      name: 'max',
      type: 'number',
      defaultValue: '4',
      description: 'Number of rating marks (integer 1–10).',
    },
    {
      name: 'label',
      type: 'string',
      description: 'Optional label prefix used in the accessible name.',
    },
    {
      name: 'showValue',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows the numeric value beside the marks.',
    },
  ],
  'status-cell': [
    {
      name: 'StatusCell: tone',
      type: "'positive' | 'warning' | 'negative' | 'neutral'",
      defaultValue: "'neutral'",
      description: 'Selects the status mark shape and tone.',
    },
    {
      name: 'StatusCell: children',
      type: 'ReactNode',
      description: 'Visible text label for the status.',
    },
    {
      name: 'TrendCell: value',
      type: 'number',
      description: 'Delta value; non-finite values render an em dash.',
    },
    {
      name: 'TrendCell: format',
      type: '(value: number) => string',
      defaultValue: '(value) => `${value > 0 ? "+" : ""}${value}%`',
      description: 'Formats the displayed delta.',
    },
    {
      name: 'TrendCell: invert',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Treats a decrease as favorable for cost-like metrics.',
    },
  ],
  'variance-table': [
    {
      name: 'rows',
      type: 'readonly VarianceTableRow[]',
      description: 'Rows with id, label, actual, comparison, optional level, total, higherIsBetter, and note.',
    },
    {
      name: 'actualLabel',
      type: 'string',
      defaultValue: "'Actual'",
      description: 'Header for the actual column.',
    },
    {
      name: 'comparisonLabel',
      type: 'string',
      defaultValue: "'Comparison'",
      description: 'Header for the comparison column.',
    },
    {
      name: 'format',
      type: '(value: number | null) => string',
      defaultValue: 'en-US number formatter',
      description: 'Formats numeric values in the actual, comparison, and variance columns.',
    },
    {
      name: 'percentDigits',
      type: 'number',
      defaultValue: '1',
      description: 'Decimal places for variance percent.',
    },
  ],
  'bullet-chart': [
    {
      name: 'items',
      type: 'readonly BulletItem[]',
      description: 'Rows `{ id, label, value, target?, max?, ranges? }`.',
    },
    {
      name: 'format',
      type: '(value: number) => string',
      defaultValue: 'String',
      description: 'Formats actual and target values.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Accessible name for the chart group.',
    },
  ],
  'waterfall-chart': [
    {
      name: 'items',
      type: 'readonly WaterfallItem[]',
      description: 'Steps `{ id, label, value, kind?: "delta" | "total" }`.',
    },
    {
      name: 'format',
      type: '(value: number) => string',
      defaultValue: 'String',
      description: 'Formats bar values and labels.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
  ],
  'line-chart': [
    {
      name: 'labels',
      type: 'readonly string[]',
      description: 'Category labels for the x-axis.',
    },
    {
      name: 'series',
      type: 'readonly LineChartSeries[]',
      description: 'Series `{ id, label, values, tone? }`; null values break the line.',
    },
    {
      name: 'format',
      type: '(value: number) => string',
      defaultValue: 'String',
      description: 'Formats point and axis values.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
  ],
  'grouped-bar-chart': [
    {
      name: 'labels',
      type: 'readonly string[]',
      description: 'Category labels for each bar group.',
    },
    {
      name: 'series',
      type: 'readonly GroupedBarSeries[]',
      description: 'Series `{ id, label, values, tone? }`; null values are skipped.',
    },
    {
      name: 'format',
      type: '(value: number) => string',
      defaultValue: 'String',
      description: 'Formats axis and bar values.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
  ],
  'risk-matrix': [
    {
      name: 'items',
      type: 'readonly RiskMatrixItem[]',
      description: 'Markers `{ id, label, likelihood, impact, tone? }`.',
    },
    {
      name: 'max',
      type: 'number',
      defaultValue: '5',
      description: 'Upper bound for both likelihood and impact axes.',
    },
    {
      name: 'likelihoodLabel',
      type: 'string',
      defaultValue: "'Likelihood'",
      description: 'X-axis label.',
    },
    {
      name: 'impactLabel',
      type: 'string',
      defaultValue: "'Impact'",
      description: 'Y-axis label.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'Chart title and accessible name.',
    },
  ],
} satisfies Record<PageId, readonly PageProp[]>
