import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BodyColumns, Page, Rule, Spread } from './Layout'

describe('Layout primitives', () => {
  describe('Spread', () => {
    it('renders a section with container and grid wrappers', () => {
      const { container } = render(
        <Spread>
          <p>content</p>
        </Spread>,
      )
      const section = container.querySelector('section')
      expect(section).toHaveClass('folio-spread')
      const wrapper = section?.querySelector('.folio-spread-container')
      expect(wrapper).not.toBeNull()
      const grid = wrapper?.querySelector('.folio-spread-grid')
      expect(grid).not.toBeNull()
      expect(grid).toHaveTextContent('content')
    })

    it('adds folio-spread--spined when spined is set', () => {
      const { container } = render(<Spread spined>content</Spread>)
      const section = container.querySelector('section')
      expect(section).toHaveClass('folio-spread', 'folio-spread--spined')
    })

    it('passes through className, id, and aria-label', () => {
      render(
        <Spread className="custom" id="spread-1" aria-label="Intro">
          content
        </Spread>,
      )
      const section = screen.getByLabelText('Intro')
      expect(section).toHaveClass('folio-spread', 'custom')
      expect(section).toHaveAttribute('id', 'spread-1')
    })

    it('forwards ref to the section element', () => {
      const ref = createRef<HTMLElement>()
      render(<Spread ref={ref}>content</Spread>)
      expect(ref.current).toBeInstanceOf(HTMLElement)
      expect(ref.current?.tagName).toBe('SECTION')
      expect(ref.current).toHaveClass('folio-spread')
    })
  })

  describe('Page', () => {
    it('renders folio-page and folio-page--left for side left', () => {
      render(<Page side="left">left</Page>)
      const page = screen.getByText('left')
      expect(page).toHaveClass('folio-page', 'folio-page--left')
      expect(page).not.toHaveClass('folio-page--headline-first')
    })

    it('renders right and headline-first classes and forwards className and ref', () => {
      const ref = createRef<HTMLDivElement>()
      render(
        <Page side="right" headlineFirst className="extra" ref={ref}>
          right
        </Page>,
      )
      const page = screen.getByText('right')
      expect(page).toHaveClass(
        'folio-page',
        'folio-page--right',
        'folio-page--headline-first',
        'extra',
      )
      expect(ref.current).toBe(page)
    })
  })

  describe('BodyColumns', () => {
    it('renders folio-body-cols and forwards className and ref', () => {
      const ref = createRef<HTMLDivElement>()
      render(
        <BodyColumns className="prose" ref={ref}>
          <p>one</p>
        </BodyColumns>,
      )
      const el = screen.getByText('one').parentElement
      expect(el).toHaveClass('folio-body-cols', 'prose')
      expect(ref.current).toBe(el)
    })
  })

  describe('Rule', () => {
    it('renders a strong hr by default and forwards ref', () => {
      const ref = createRef<HTMLHRElement>()
      render(<Rule ref={ref} />)
      const hr = screen.getByRole('separator')
      expect(hr).toHaveClass('folio-rule', 'folio-rule--strong')
      expect(ref.current).toBe(hr)
    })

    it('renders the light variant with merged className', () => {
      render(<Rule variant="light" className="custom" />)
      const hr = screen.getByRole('separator')
      expect(hr).toHaveClass('folio-rule', 'folio-rule--light', 'custom')
    })
  })
})
