import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import ReleaseList from '../src/components/ReleaseList'
import { createRelease } from './fixtures'

describe('ReleaseList', () => {
  it('shows a loading state while releases are loading', () => {
    render(<ReleaseList isLoading onDelete={vi.fn()} onView={vi.fn()} releases={[]} />)

    expect(screen.getByRole('status', { name: 'Loading releases' })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Releases' })).not.toBeInTheDocument()
  })

  it('shows an empty state when there are no releases', () => {
    render(<ReleaseList isLoading={false} onDelete={vi.fn()} onView={vi.fn()} releases={[]} />)

    expect(screen.getByText('No releases found')).toBeInTheDocument()
  })

  it('renders progress and opens a release from its View action', () => {
    const onView = vi.fn()
    const release = createRelease()
    render(
      <ReleaseList
        isLoading={false}
        onDelete={vi.fn()}
        onView={onView}
        releases={[release]}
      />,
    )

    const viewButton = screen.getByRole('button', { name: 'View' })
    expect(screen.getByText(release.name)).toBeInTheDocument()
    expect(screen.getByText('1/2 steps')).toBeInTheDocument()
    expect(document.querySelector('.progress-fill')).toHaveStyle({ width: '50%' })

    fireEvent.click(viewButton)
    expect(onView).toHaveBeenCalledWith(release.id)
  })

  it('requests deletion for the release on its row', () => {
    const onDelete = vi.fn()
    const release = createRelease()
    render(
      <ReleaseList
        isLoading={false}
        onDelete={onDelete}
        onView={vi.fn()}
        releases={[release]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: `Delete ${release.name}` }))
    expect(onDelete).toHaveBeenCalledWith(release.id)
  })
})
