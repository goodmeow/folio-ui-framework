import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TextInput } from './TextInput'

describe('TextInput', () => {
  it('links the label to the input via htmlFor/id and renders the field wrapper', () => {
    render(<TextInput label="Email" />)
    const input = screen.getByLabelText('Email')
    const label = screen.getByText('Email')
    expect(label).toHaveAttribute('for', input.id)
    expect(input.id).not.toBe('')
    expect(input).toHaveClass('folio-text-input')
    expect(input.closest('.folio-field')).not.toBeNull()
    expect(label).toHaveClass('folio-field-label')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(input).not.toHaveAttribute('aria-describedby')
  })

  it('renders hint and error with ids joined in aria-describedby order', () => {
    render(
      <TextInput label="Email" hint="Use your work address" error="Email is required" />,
    )
    const input = screen.getByLabelText('Email')
    const hint = screen.getByText('Use your work address')
    const error = screen.getByText('Email is required')
    expect(hint).toHaveClass('folio-field-hint')
    expect(error).toHaveClass('folio-field-error')
    expect(input).toHaveAttribute('aria-describedby', `${hint.id} ${error.id}`)
  })

  it('sets aria-invalid and invalid wrapper class for invalid or error', () => {
    const { rerender } = render(<TextInput label="Email" invalid />)
    let input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input.closest('.folio-field')).toHaveClass('folio-field--invalid')

    rerender(<TextInput label="Email" error="Required" />)
    input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input.closest('.folio-field')).toHaveClass('folio-field--invalid')
    expect(screen.getByText('Required')).toHaveAttribute('id', input.getAttribute('aria-describedby'))

    rerender(<TextInput label="Email" />)
    input = screen.getByLabelText('Email')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(input.closest('.folio-field')).not.toHaveClass('folio-field--invalid')
  })

  it('respects a custom id and merges className and containerClassName', () => {
    render(
      <TextInput
        label="Email"
        id="contact-email"
        hint="Hint"
        error="Error"
        className="custom-input"
        containerClassName="custom-field"
      />,
    )
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('id', 'contact-email')
    expect(screen.getByText('Email')).toHaveAttribute('for', 'contact-email')
    expect(input).toHaveClass('folio-text-input', 'custom-input')
    expect(input.closest('.folio-field')).toHaveClass('folio-field', 'custom-field')
    const describedBy = input.getAttribute('aria-describedby') ?? ''
    expect(describedBy).toContain(screen.getByText('Hint').id)
    expect(describedBy).toContain(screen.getByText('Error').id)
  })

  it('preserves a consumer-provided aria-describedby', () => {
    render(<TextInput label="Email" hint="Hint" aria-describedby="external-note" />)
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute(
      'aria-describedby',
      `${screen.getByText('Hint').id} external-note`,
    )
  })

  it('forwards native props and ref and calls onChange when typing', async () => {
    const user = userEvent.setup()
    const ref = createRef<HTMLInputElement>()
    const onChange = vi.fn()
    render(
      <TextInput
        ref={ref}
        label="Email"
        name="email"
        placeholder="you@example.com"
        autoComplete="email"
        onChange={onChange}
      />,
    )
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('name', 'email')
    expect(input).toHaveAttribute('placeholder', 'you@example.com')
    expect(input).toHaveAttribute('autocomplete', 'email')
    expect(ref.current).toBe(input)
    expect(ref.current).toBeInstanceOf(HTMLInputElement)

    await user.type(input, 'a@b.co')
    expect(onChange).toHaveBeenCalled()
    expect(input).toHaveValue('a@b.co')
  })
})
