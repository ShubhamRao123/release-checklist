import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App'
import {
  createRelease,
  deleteRelease,
  getReleases,
  setReleaseStep,
  updateRelease,
} from '../src/api/releases'
import { createRelease as makeRelease } from './fixtures'

vi.mock('../src/api/releases', () => ({
  createRelease: vi.fn(),
  deleteRelease: vi.fn(),
  getReleases: vi.fn(),
  setReleaseStep: vi.fn(),
  updateRelease: vi.fn(),
}))

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getReleases).mockResolvedValue([])
    vi.mocked(createRelease).mockResolvedValue(makeRelease({ id: 'created' }))
    vi.mocked(deleteRelease).mockResolvedValue()
    vi.mocked(updateRelease).mockResolvedValue(makeRelease())
    vi.mocked(setReleaseStep).mockResolvedValue(makeRelease())
  })

  it('loads releases and filters by name and status', async () => {
    const planned = makeRelease({ id: 'planned', name: 'Planned release', status: 'planned' })
    const complete = makeRelease({ id: 'complete', name: 'Completed release', status: 'done' })
    vi.mocked(getReleases).mockResolvedValue([planned, complete])
    const user = userEvent.setup()
    render(<App />)

    expect(await screen.findByText('Planned release')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Release details' })).not.toBeInTheDocument()

    await user.type(screen.getByRole('textbox', { name: 'Search releases' }), 'completed')
    expect(screen.getByText('Completed release')).toBeInTheDocument()
    expect(screen.queryByText('Planned release')).not.toBeInTheDocument()

    await user.clear(screen.getByRole('textbox', { name: 'Search releases' }))
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter releases by status' }), {
      target: { value: 'planned' },
    })
    expect(screen.getByText('Planned release')).toBeInTheDocument()
    expect(screen.queryByText('Completed release')).not.toBeInTheDocument()
  })

  it('shows only the chosen release details and returns to the release list', async () => {
    const releases = [
      makeRelease({ id: 'first', name: 'First release' }),
      makeRelease({ id: 'second', name: 'Second release' }),
    ]
    vi.mocked(getReleases).mockResolvedValue(releases)
    const user = userEvent.setup()
    render(<App />)

    expect(await screen.findByText('First release')).toBeInTheDocument()
    expect(screen.getByText('Second release')).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'View' })[1])

    expect(await screen.findByRole('heading', { name: 'Second release' })).toBeInTheDocument()
    expect(screen.queryByText('First release')).not.toBeInTheDocument()
    expect(screen.queryByText('Second release', { selector: '.release-row-content *' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /All releases/ }))
    expect(screen.getByText('First release')).toBeInTheDocument()
    expect(screen.getByText('Second release')).toBeInTheDocument()
  })

  it('creates a release from the editor form', async () => {
    const createdRelease = makeRelease({ id: 'created', name: 'Release 2.0' })
    vi.mocked(createRelease).mockResolvedValue(createdRelease)
    const user = userEvent.setup()
    render(<App />)

    await user.click(await screen.findByRole('button', { name: 'New release' }))
    await user.type(screen.getByLabelText('Release name'), 'Release 2.0')
    const dateInput = screen.getByLabelText('Release date')
    fireEvent.change(dateInput, { target: { value: '2026-06-01T09:30' } })
    await user.type(screen.getByLabelText('Additional information'), 'Deployment notes')
    await user.click(screen.getByRole('button', { name: 'Create release' }))

    await waitFor(() =>
      expect(createRelease).toHaveBeenCalledWith(
        'Release 2.0',
        new Date('2026-06-01T09:30').toISOString(),
        'Deployment notes',
      ),
    )
    expect(await screen.findByRole('heading', { name: 'Release 2.0' })).toBeInTheDocument()
  })

  it('asks for confirmation before deleting a release', async () => {
    const release = makeRelease()
    vi.mocked(getReleases).mockResolvedValue([release])
    const user = userEvent.setup()
    render(<App />)

    await user.click(await screen.findByRole('button', { name: /Delete Release 1\.0/ }))
    const dialog = screen.getByRole('dialog', { name: 'Delete release?' })
    expect(dialog).toHaveTextContent(release.name)

    await user.click(screen.getByRole('button', { name: 'Delete release' }))

    await waitFor(() => expect(deleteRelease).toHaveBeenCalledWith(release.id))
    expect(await screen.findByText('No releases found')).toBeInTheDocument()
  })
})
