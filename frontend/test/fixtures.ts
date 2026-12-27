import type { Release } from '../src/api/types'

export function createRelease(overrides: Partial<Release> = {}): Release {
  return {
    id: 'release-1',
    name: 'Release 1.0',
    date: '2026-05-10T14:30:00.000Z',
    status: 'ongoing',
    additionalInfo: 'Release notes',
    steps: [
      { id: 'step-1', name: 'Run tests', completed: true },
      { id: 'step-2', name: 'Deploy', completed: false },
    ],
    ...overrides,
  }
}
