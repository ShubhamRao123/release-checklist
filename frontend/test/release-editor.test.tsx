import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ReleaseEditor from '../src/components/ReleaseEditor'
import { createRelease } from './fixtures'

describe('ReleaseEditor', () => {
  it('shows guidance when no release is selected', () => {
    render(
      <ReleaseEditor
        isCreating={false}
        isSaving={false}
        onBackToReleases={vi.fn()}
        onCancel={vi.fn()}
        onCreate={vi.fn()}
        onDelete={vi.fn()}
        onSaveInfo={vi.fn()}
        onToggleStep={vi.fn()}
        release={null}
      />,
    )

    expect(screen.getByText('Your next release starts here')).toBeInTheDocument()
  })

  it('submits trimmed values when creating a release', async () => {
    const user = userEvent.setup()
    const onCreate = vi.fn().mockResolvedValue(undefined)
    render(
      <ReleaseEditor
        isCreating
        isSaving={false}
        onBackToReleases={vi.fn()}
        onCancel={vi.fn()}
        onCreate={onCreate}
        onDelete={vi.fn()}
        onSaveInfo={vi.fn()}
        onToggleStep={vi.fn()}
        release={null}
      />,
    )

    await user.type(screen.getByLabelText('Release name'), '  Release 2.0  ')
    const dateInput = screen.getByLabelText('Release date')
    fireEvent.change(dateInput, { target: { value: '2026-06-01T09:30' } })
    await user.type(
      screen.getByLabelText('Additional information'),
      '  Deployment notes  ',
    )
    await user.click(screen.getByRole('button', { name: 'Create release' }))

    expect(onCreate).toHaveBeenCalledWith(
      'Release 2.0',
      '2026-06-01T09:30',
      'Deployment notes',
    )
  })

  it('saves notes, toggles checklist steps, and requests deletion', async () => {
    const user = userEvent.setup()
    const release = createRelease()
    const onSaveInfo = vi.fn().mockResolvedValue(undefined)
    const onToggleStep = vi.fn().mockResolvedValue(undefined)
    const onDelete = vi.fn()
    render(
      <ReleaseEditor
        isCreating={false}
        isSaving={false}
        onBackToReleases={vi.fn()}
        onCancel={vi.fn()}
        onCreate={vi.fn()}
        onDelete={onDelete}
        onSaveInfo={onSaveInfo}
        onToggleStep={onToggleStep}
        release={release}
      />,
    )

    const checkboxes = screen.getAllByRole('checkbox')
    await user.click(checkboxes[1])
    expect(onToggleStep).toHaveBeenCalledWith(release.id, 'step-2', true)

    const notes = screen.getByPlaceholderText(
      'Add release notes, links, or anything the team should know...',
    )
    await user.clear(notes)
    await user.type(notes, ' Updated notes ')
    await user.click(screen.getByRole('button', { name: 'Save notes' }))
    expect(onSaveInfo).toHaveBeenCalledWith(release.id, 'Updated notes')

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onDelete).toHaveBeenCalledWith(release.id)
  })
})
