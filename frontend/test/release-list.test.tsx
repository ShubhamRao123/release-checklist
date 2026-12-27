import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import ReleaseList from '../src/components/ReleaseList'
import { createRelease } from './fixtures'

describe('ReleaseList', () => {
  it('shows a loading state while releases are loading', () => {
    render(<ReleaseList isLoading onSelect={vi.fn()} releases={[]} selectedId={null} />)

    expect(screen.getByRole('status', { name: 'Loading releases' })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Releases' })).not.toBeInTheDocument()
  })

  it('shows an empty state when there are no releases', () => {
    render(<ReleaseList isLoading={false} onSelect={vi.fn()} releases={[]} selectedId={null} />)

    expect(screen.getByText('No releases found')).toBeInTheDocument()
  })

  it('renders progress and selects a release when clicked', () => {
    const onSelect = vi.fn()
    const release = createRelease()
    render(
      <ReleaseList
        isLoading={false}
        onSelect={onSelect}
        releases={[release]}
        selectedId={release.id}
      />,
    )

    const row = screen.getByRole('button', { name: /Release 1\.0/ })
    expect(row).toHaveAttribute('aria-current', 'true')
    expect(screen.getByText('1/2 steps')).toBeInTheDocument()
    expect(row.querySelector('.progress-fill')).toHaveStyle({ width: '50%' })

    fireEvent.click(row)

    expect(onSelect).toHaveBeenCalledWith(release.id)
  })
})
