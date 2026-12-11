import { fireEvent, render, screen } from '@testing-library/react'
import ListStates from './components/ListStates'

const props = {
  loadingText: 'Loading events...',
  errorTitle: "Couldn't load events",
  skeleton: <div>skeleton</div>,
}

test('shows the skeleton while loading', () => {
  render(<ListStates {...props} items={null} loadError="" onRetry={() => {}}>empty</ListStates>)

  expect(screen.getByText('Loading events...')).toBeInTheDocument()
  expect(screen.getByText('skeleton')).toBeInTheDocument()
})

test('offers a retry when loading fails', () => {
  const onRetry = vi.fn()
  render(<ListStates {...props} items={null} loadError="Network down" onRetry={onRetry}>empty</ListStates>)

  expect(screen.getByRole('alert')).toHaveTextContent("Couldn't load events")
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  expect(onRetry).toHaveBeenCalled()
})

test('shows the empty state when there is nothing to list', () => {
  render(<ListStates {...props} items={[]} loadError="" onRetry={() => {}}>Nothing here</ListStates>)

  expect(screen.getByText('Nothing here')).toBeInTheDocument()
})

test('stays out of the way when there are items', () => {
  const { container } = render(
    <ListStates {...props} items={[1]} loadError="" onRetry={() => {}}>Nothing here</ListStates>,
  )

  expect(container).toBeEmptyDOMElement()
})
