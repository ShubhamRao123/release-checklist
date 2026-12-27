import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatusBadge from '../src/components/StatusBadge'

describe('StatusBadge', () => {
  it.each([
    ['planned', 'Planned'],
    ['ongoing', 'In progress'],
    ['done', 'Completed'],
  ] as const)('shows the label for %s status', (status, label) => {
    render(<StatusBadge status={status} />)

    expect(screen.getByText(label)).toBeInTheDocument()
    expect(screen.getByText(label)).toHaveClass(`status-${status}`)
  })
})
