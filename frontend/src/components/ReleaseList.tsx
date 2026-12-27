import type { Release } from '../api/types'
import StatusBadge from './StatusBadge'

type Props = {
  releases: Release[]
  selectedId: string | null
  isLoading: boolean
  onSelect: (id: string) => void
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

export default function ReleaseList({ releases, selectedId, isLoading, onSelect }: Props) {
  if (isLoading) {
    return (
      <div aria-label="Loading releases" className="space-y-3 p-5" role="status">
        <span className="sr-only">Loading releases...</span>
        {[0, 1, 2].map((item) => <div className="skeleton-row" key={item} />)}
      </div>
    )
  }

  if (!releases.length) {
    return (
      <div className="empty-list">
        <span className="empty-list-icon" aria-hidden="true">↗</span>
        <h3 className="font-semibold text-slate-800">No releases found</h3>
        <p className="mt-1 text-sm text-slate-500">Try a different search or create a new release.</p>
      </div>
    )
  }

  return (
    <ul aria-label="Releases" className="divide-y divide-slate-100">
      {releases.map((release) => {
        const completedCount = release.steps.filter((step) => step.completed).length
        const progress = release.steps.length ? (completedCount / release.steps.length) * 100 : 0
        const selected = release.id === selectedId

        return (
          <li key={release.id}>
            <button
              aria-current={selected ? 'true' : undefined}
              className={`release-row w-full text-left ${selected ? 'release-row-selected' : ''}`}
              onClick={() => onSelect(release.id)}
              type="button"
            >
              <span className="release-row-main">
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-slate-800">{release.name}</span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {dateFormatter.format(new Date(release.date))}
                  </span>
                </span>
                <StatusBadge status={release.status} />
              </span>
              <span className="mt-3 flex items-center gap-3">
                <span aria-hidden="true" className="progress-track">
                  <span className="progress-fill" style={{ width: `${progress}%` }} />
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  {completedCount}/{release.steps.length} steps
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
