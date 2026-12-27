import type { Release } from '../api/types'
import StatusBadge from './StatusBadge'

type Props = {
  releases: Release[]
  isLoading: boolean
  onView: (id: string) => void
  onDelete: (id: string) => void
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

export default function ReleaseList({ releases, isLoading, onView, onDelete }: Props) {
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

        return (
          <li className="release-row" key={release.id}>
            <div className="release-row-content">
              <div className="release-row-main">
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-slate-800">{release.name}</span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {dateFormatter.format(new Date(release.date))}
                  </span>
                </span>
                <StatusBadge status={release.status} />
              </div>
              <div className="mt-3 flex items-center gap-3">
                <span aria-hidden="true" className="progress-track">
                  <span className="progress-fill" style={{ width: `${progress}%` }} />
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  {completedCount}/{release.steps.length} steps
                </span>
              </div>
            </div>
            <div className="release-row-actions">
              <button className="button-view-release" onClick={() => onView(release.id)} type="button">
                View
              </button>
              <button
                aria-label={`Delete ${release.name}`}
                className="button-delete-release"
                onClick={() => onDelete(release.id)}
                type="button"
              >
                <TrashIcon />
                <span>Delete</span>
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function TrashIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4 6h12M8 6V4h4v2m2 0-.6 10H6.6L6 6m2.5 3v4m3-4v4" />
    </svg>
  )
}
