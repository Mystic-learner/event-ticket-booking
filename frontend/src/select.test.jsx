import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import Select from './components/Select'

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma' },
]

function Harness({ onChange = () => {} }) {
  const [value, setValue] = useState('a')
  return (
    <Select
      aria-label="Letter"
      options={OPTIONS}
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange(next)
      }}
    />
  )
}

test('shows the current choice and opens a list of options', async () => {
  const user = userEvent.setup()
  render(<Harness />)
  const box = screen.getByRole('combobox', { name: 'Letter' })

  expect(box).toHaveTextContent('Alpha')
  expect(box).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

  await user.click(box)

  expect(box).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getAllByRole('option')).toHaveLength(3)
  expect(screen.getByRole('option', { name: 'Alpha', selected: true })).toBeInTheDocument()
})

test('picks an option with the mouse and closes', async () => {
  const onChange = vi.fn()
  const user = userEvent.setup()
  render(<Harness onChange={onChange} />)

  await user.click(screen.getByRole('combobox', { name: 'Letter' }))
  await user.click(screen.getByRole('option', { name: 'Gamma' }))

  expect(onChange).toHaveBeenCalledWith('c')
  expect(screen.getByRole('combobox', { name: 'Letter' })).toHaveTextContent('Gamma')
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
})

test('works from the keyboard', async () => {
  const onChange = vi.fn()
  const user = userEvent.setup()
  render(<Harness onChange={onChange} />)

  await user.tab()
  await user.keyboard('{ArrowDown}')
  expect(screen.getByRole('listbox')).toBeInTheDocument()
  await user.keyboard('{ArrowDown}{Enter}')

  expect(onChange).toHaveBeenCalledWith('b')
  expect(screen.getByRole('combobox', { name: 'Letter' })).toHaveTextContent('Beta')
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
})

test('closes on Escape or an outside click without changing the choice', async () => {
  const onChange = vi.fn()
  const user = userEvent.setup()
  render(<Harness onChange={onChange} />)
  const box = screen.getByRole('combobox', { name: 'Letter' })

  await user.click(box)
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

  await user.click(box)
  await user.click(document.body)
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  expect(onChange).not.toHaveBeenCalled()
})
