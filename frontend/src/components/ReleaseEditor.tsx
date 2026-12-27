import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import type { Release, ReleaseStep } from '../api/types'
import StatusBadge from './StatusBadge'

type Props = {
  release: Release | null
  isCreating: boolean
  isSaving: boolean
  onBackToReleases: () => void
  onCancel: () => void
  onCreate: (name: string, date: string, additionalInfo: string) => Promise<void>
  onSaveInfo: (releaseId: string, additionalInfo: string) => Promise<void>
  onToggleStep: (releaseId: string, stepId: string, completed: boolean) => Promise<void>
  onDelete: (releaseId: string) => void
}

function localDateTimeValue(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}

export default function ReleaseEditor({
  release,
  isCreating,
  isSaving,
  onBackToReleases,
  onCancel,
  onCreate,
  onSaveInfo,
  onToggleStep,
  onDelete,
}: Props) {
  const [name, setName] = useState('')
  const [date, setDate] = useState(localDateTimeValue(new Date()))
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (isCreating) {
      setName('')
      setDate(localDateTimeValue(new Date()))
      setNotes('')
      return
    }
    setNotes(release?.additionalInfo ?? '')
  }, [isCreating, release?.id, release?.additionalInfo])

  if (isCreating) {
    const handleCreate = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      void onCreate(name.trim(), date, notes.trim())
    }

    return (
      <form className="editor-content" onSubmit={handleCreate}>
        <div className="editor-heading">
          <div>
            <p className="eyebrow">GET STARTED</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Create a release</h2>
            <p className="mt-1 text-sm text-slate-500">Add the basics. You can update the checklist anytime.</p>
          </div>
          <button className="text-sm font-medium text-slate-500 hover:text-slate-800" onClick={onCancel} type="button">
            Back to all releases
          </button>
        </div>

        <div className="mt-7 space-y-5">
          <Field label="Release name">
            <input
              autoFocus
              className="text-input"
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Version 2.4.0"
              required
              value={name}
            />
          </Field>
          <Field label="Release date">
            <input
              className="text-input"
              onChange={(event) => setDate(event.target.value)}
              required
              type="datetime-local"
              value={date}
            />
          </Field>
          <Field label="Additional information">
            <textarea
              className="notes-input"
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add release notes, links, or anything the team should know..."
              rows={4}
              value={notes}
            />
          </Field>
        </div>
        <div className="mt-6 flex justify-end">
          <button className="button-primary" disabled={isSaving || !name.trim() || !date} type="submit">
            {isSaving ? 'Creating...' : 'Create release'}
          </button>
        </div>
      </form>
    )
  }

  if (!release) {
    return (
      <div className="editor-empty">
        <div className="editor-empty-art" aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="none">
            <rect x="8" y="10" width="32" height="29" rx="5" />
            <path d="M15 6v8M33 6v8M8 19h32M16 26h7M16 32h15" />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">Your next release starts here</h2>
        <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
          Select a release to review its checklist, or create one to get things moving.
        </p>
      </div>
    )
  }

  const handleSaveInfo = () => void onSaveInfo(release.id, notes.trim())

  return (
    <div className="editor-content">
      <button className="back-to-releases" onClick={onBackToReleases} type="button">
        <span aria-hidden="true">←</span>
        All releases
      </button>
      <div className="editor-heading">
        <div className="min-w-0">
          <p className="eyebrow">RELEASE DETAILS</p>
          <h2 className="mt-1 truncate text-xl font-bold text-slate-900">{release.name}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {new Intl.DateTimeFormat(undefined, {
              weekday: 'short',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            }).format(new Date(release.date))}
          </p>
        </div>
        <button
          className="button-danger-action"
          disabled={isSaving}
          onClick={() => void onDelete(release.id)}
          type="button"
        >
          <TrashIcon />
          <span className="sr-only sm:not-sr-only">Delete</span>
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-slate-800">Release status</p>
          <p className="mt-0.5 text-xs text-slate-500">Automatically based on checklist progress</p>
        </div>
        <StatusBadge status={release.status} />
      </div>

      <section className="mt-7" aria-labelledby="checklist-title">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h3 id="checklist-title" className="text-sm font-bold text-slate-900">Release checklist</h3>
            <p className="mt-1 text-xs text-slate-500">Complete each step to ship with confidence.</p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {release.steps.filter((step) => step.completed).length} of {release.steps.length}
          </span>
        </div>
        <ul className="checklist">
          {release.steps.map((step: ReleaseStep) => (
            <li key={step.id}>
              <label className={`checklist-item ${step.completed ? 'checklist-item-done' : ''}`}>
                <input
                  checked={step.completed}
                  disabled={isSaving}
                  onChange={(event) => void onToggleStep(release.id, step.id, event.target.checked)}
                  type="checkbox"
                />
                <span>{step.name}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-7" aria-labelledby="notes-title">
        <div className="mb-2">
          <h3 id="notes-title" className="text-sm font-bold text-slate-900">Additional information</h3>
          <p className="mt-1 text-xs text-slate-500">Notes and context for this release.</p>
        </div>
        <textarea
          className="notes-input"
          disabled={isSaving}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Add release notes, links, or anything the team should know..."
          rows={4}
          value={notes}
        />
      </section>

      <div className="mt-4 flex justify-end">
        <button
          className="button-primary"
          disabled={isSaving || notes.trim() === (release.additionalInfo ?? '')}
          onClick={handleSaveInfo}
          type="button"
        >
          {isSaving ? 'Saving...' : 'Save notes'}
        </button>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
    </label>
  )
}

function TrashIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4 6h12M8 6V4h4v2m2 0-.6 10H6.6L6 6m2.5 3v4m3-4v4" />
    </svg>
  )
}
