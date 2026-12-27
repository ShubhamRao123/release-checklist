import type { ReleaseStatus } from '../api/types'

const labels: Record<ReleaseStatus, string> = {
  planned: 'Planned',
  ongoing: 'In progress',
  done: 'Completed',
}

export default function StatusBadge({ status }: { status: ReleaseStatus }) {
  return <span className={`status-badge status-${status}`}>{labels[status]}</span>
}
