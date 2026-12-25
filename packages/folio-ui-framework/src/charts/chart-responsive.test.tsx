import { act, cleanup, render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DumbbellChart } from './DumbbellChart/DumbbellChart'
import { ScatterPlot } from './ScatterPlot/ScatterPlot'
import { ScrollLineChart } from './ScrollLineChart/ScrollLineChart'
import { ScrollyStackedColumns } from './ScrollyStackedColumns/ScrollyStackedColumns'
import { StackedBarChart } from './StackedBarChart/StackedBarChart'
import { UnitMatrix } from './UnitMatrix/UnitMatrix'
import { WaffleLattice } from './WaffleLattice/WaffleLattice'

class MockResizeObserver {
  static instances: MockResizeObserver[] = []
  callback: ResizeObserverCallback
  targets: Element[] = []
  disconnected = false

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback
    MockResizeObserver.instances.push(this)
  }

  observe(target: Element) {
    this.targets.push(target)
  }

  unobserve() {}

  disconnect() {
    this.disconnected = true
  }

  trigger(width: number) {
    const target = this.targets[0]
    this.callback(
      [
        {
          contentRect: { width } as DOMRectReadOnly,
          target,
        } as ResizeObserverEntry,
      ],
      this as unknown as ResizeObserver,
    )
  }
}

interface ResponsiveCase {
  name: string
  element: () => ReactElement
  fallbackViewBox: string
  verify?: (container: HTMLElement) => void
}

const cases: ResponsiveCase[] = [
  {
    name: 'UnitMatrix',
    element: () => (
      <UnitMatrix
        items={[
          { id: 'a', label: 'A', value: 1 },
          { id: 'b', label: 'B', value: 2 },
          { id: 'c', label: 'C', value: 3 },
        ]}
        title="Matrix"
      />
    ),
    fallbackViewBox: '0 0 200 56',
    verify: (container) => {
      const rect = container.querySelector('.folio-unit-rect')
      expect(Number(rect?.getAttribute('width'))).toBeCloseTo(96)
    },
  },
  {
    name: 'StackedBarChart',
    element: () => (
      <StackedBarChart
        segments={[
          { key: 'a', label: 'A', value: 25 },
          { key: 'b', label: 'B', value: 75 },
        ]}
      />
    ),
    fallbackViewBox: '0 0 100 48',
    verify: (container) => {
      const rects = container.querySelectorAll('.folio-stacked-seg')
      expect(Number(rects[0]?.getAttribute('width'))).toBeCloseTo(80)
      expect(Number(rects[1]?.getAttribute('width'))).toBeCloseTo(240)
      expect(Number(rects[1]?.getAttribute('x'))).toBeCloseTo(80)
    },
  },
  {
    name: 'DumbbellChart',
    element: () => (
      <DumbbellChart
        rows={[{ id: 'a', label: 'A', baseline: 10, latest: 20 }]}
      />
    ),
    fallbackViewBox: '0 0 400 48',
    verify: (container) => {
      const circle = container.querySelector('.folio-dumbbell-latest')
      expect(Number.isFinite(Number(circle?.getAttribute('cx')))).toBe(true)
    },
  },
  {
    name: 'WaffleLattice',
    element: () => <WaffleLattice filled={10} total={10} label="Waffle" />,
    fallbackViewBox: '0 0 142 16',
    verify: (container) => {
      const cell = container.querySelector('.folio-waffle-cell')
      expect(Number(cell?.getAttribute('width'))).toBeCloseTo(29.8)
    },
  },
  {
    name: 'ScrollLineChart',
    element: () => (
      <ScrollLineChart
        points={[
          { label: 'A', value: 1 },
          { label: 'B', value: 2 },
        ]}
      />
    ),
    fallbackViewBox: '0 0 640 200',
    verify: (container) => {
      const points = (container
        .querySelector('.folio-scroll-line-path')
        ?.getAttribute('points') ?? '')
        .trim()
        .split(/\s+/)
      const last = points[points.length - 1]?.split(',')[0]
      expect(Number(last)).toBeCloseTo(306)
    },
  },
  {
    name: 'ScrollyStackedColumns',
    element: () => (
      <ScrollyStackedColumns
        labels={['2022', '2023']}
        series={[{ key: 'core', label: 'Core', values: [10, 20] }]}
        steps={[{ id: 's1', title: 'Step', body: 'Body' }]}
      />
    ),
    fallbackViewBox: '0 0 480 280',
    verify: (container) => {
      const axis = container.querySelector('.folio-scrolly-axis')
      expect(Number(axis?.getAttribute('x2'))).toBeCloseTo(308)
    },
  },
  {
    name: 'ScatterPlot',
    element: () => (
      <ScatterPlot
        points={[
          { id: 'p1', x: 1, y: 2, category: 'Alpha' },
          { id: 'p2', x: 2, y: 4, category: 'Alpha' },
        ]}
        categories={['Alpha']}
      />
    ),
    fallbackViewBox: '0 0 480 320',
    verify: (container) => {
      const clipRect = container.querySelector('clipPath rect')
      expect(Number(clipRect?.getAttribute('width'))).toBeCloseTo(260)
    },
  },
]

describe('responsive SVG charts', () => {
  beforeEach(() => {
    MockResizeObserver.instances = []
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('keeps fallback viewBoxes when ResizeObserver is unavailable', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    for (const chartCase of cases) {
      const { container, unmount } = render(chartCase.element())
      const svg = container.querySelector('svg')
      expect(svg, `${chartCase.name} svg`).not.toBeNull()
      expect(svg?.getAttribute('viewBox'), chartCase.name).toBe(
        chartCase.fallbackViewBox,
      )
      unmount()
    }
  })

  it('updates viewBox and geometry from observed container width', () => {
    vi.stubGlobal('ResizeObserver', MockResizeObserver)
    for (const chartCase of cases) {
      const { container, unmount } = render(chartCase.element())
      const svg = container.querySelector('svg')
      expect(svg, `${chartCase.name} svg`).not.toBeNull()
      expect(svg?.getAttribute('viewBox'), chartCase.name).toBe(
        chartCase.fallbackViewBox,
      )

      const observer = MockResizeObserver.instances.at(-1)
      expect(observer, `${chartCase.name} observer`).toBeDefined()
      expect(observer?.targets[0]).toBe(container.firstElementChild)

      act(() => observer?.trigger(320))
      expect(
        svg?.getAttribute('viewBox')?.startsWith('0 0 320 '),
        chartCase.name,
      ).toBe(true)
      chartCase.verify?.(container)
      unmount()
      expect(observer?.disconnected, chartCase.name).toBe(true)
    }
  })
})
