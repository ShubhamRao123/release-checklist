import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { createRelease, deleteRelease, getReleases, setReleaseStep, updateRelease } from './api/releases'
import type { Release } from './api/types'
import ReleaseList from './components/ReleaseList'
import './App.css'

const ReleaseEditor = lazy(() => import('./components/ReleaseEditor'))

type StatusFilter = 'all' | Release['status']

function App() {
  const [releases, setReleases] = useState<Release[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const selectedRelease = releases.find((release) => release.id === selectedId) ?? null
  const pendingDeleteRelease = releases.find((release) => release.id === pendingDeleteId) ?? null

  useEffect(() => {
    let isMounted = true

    getReleases()
      .then((data) => {
        if (isMounted) {
          setReleases(data)
        }
      })
      .catch((requestError: Error) => {
        if (isMounted) setError(requestError.message)
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const summary = useMemo(
    () => ({
      total: releases.length,
      planned: releases.filter((release) => release.status === 'planned').length,
      ongoing: releases.filter((release) => release.status === 'ongoing').length,
      done: releases.filter((release) => release.status === 'done').length,
    }),
    [releases],
  )

  const filteredReleases = useMemo(() => {
    const query = search.trim().toLowerCase()
    return releases.filter((release) => {
      const matchesSearch = !query || release.name.toLowerCase().includes(query)
      const matchesStatus = statusFilter === 'all' || release.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [releases, search, statusFilter])

  const replaceRelease = useCallback((updatedRelease: Release) => {
    setReleases((current) =>
      current.map((release) => (release.id === updatedRelease.id ? updatedRelease : release)),
    )
  }, [])

  const handleCreate = async (name: string, date: string, additionalInfo: string) => {
    setIsSaving(true)
    setError(null)
    try {
      const created = await createRelease(name, new Date(date).toISOString(), additionalInfo)
      setReleases((current) => [...current, created].sort((a, b) => a.date.localeCompare(b.date)))
      setSelectedId(created.id)
      setIsCreating(false)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not create the release.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleSaveInfo = async (releaseId: string, additionalInfo: string) => {
    setIsSaving(true)
    setError(null)
    try {
      replaceRelease(await updateRelease(releaseId, additionalInfo))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not save release notes.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleStep = async (releaseId: string, stepId: string, completed: boolean) => {
    setIsSaving(true)
    setError(null)
    try {
      replaceRelease(await setReleaseStep(releaseId, stepId, completed))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not update the checklist.')
    } finally {
      setIsSaving(false)
    }
  }

  useEffect(() => {
    if (!pendingDeleteId) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSaving) setPendingDeleteId(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [pendingDeleteId, isSaving])

  const handleDelete = (releaseId: string) => {
    setPendingDeleteId(releaseId)
  }

  const confirmDelete = async () => {
    if (!pendingDeleteId) return
    const releaseId = pendingDeleteId
    setPendingDeleteId(null)
    setIsSaving(true)
    setError(null)
    try {
      await deleteRelease(releaseId)
      const remaining = releases.filter((release) => release.id !== releaseId)
      setReleases(remaining)
      setSelectedId((current) => (current === releaseId ? null : current))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not delete the release.')
    } finally {
      setIsSaving(false)
    }
  }

  const openCreateForm = () => {
    setError(null)
    setSelectedId(null)
    setIsCreating(true)
  }

  const viewRelease = (releaseId: string) => {
    setError(null)
    setIsCreating(false)
    setSelectedId(releaseId)
  }

  const backToReleases = () => {
    setIsCreating(false)
    setSelectedId(null)
  }

  const isReleaseView = isCreating || selectedRelease !== null

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
          <a className="flex items-center gap-3" href="/" aria-label="ReleaseCheck home">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M5 16.5 10.5 11l3 3L20 7.5" />
                <path d="M14.5 7.5H20v5.5" />
              </svg>
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">ReleaseCheck</span>
          </a>
          <div className="hidden items-center gap-2 text-sm text-slate-500 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Your release workspace
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        {!isReleaseView && (
          <>
            <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-sm font-semibold text-indigo-600">RELEASE OVERVIEW</p>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Ship with confidence.
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
                  Keep every release on track, from the first check to production.
                </p>
              </div>
              <button className="button-primary shrink-0" onClick={openCreateForm} type="button">
                <span aria-hidden="true" className="text-lg leading-none">+</span>
                New release
              </button>
            </section>

            <section aria-label="Release summary" className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <SummaryCard label="Total releases" value={summary.total} accent="indigo" />
              <SummaryCard label="Planned" value={summary.planned} accent="slate" />
              <SummaryCard label="In progress" value={summary.ongoing} accent="blue" />
              <SummaryCard label="Completed" value={summary.done} accent="green" />
            </section>
          </>
        )}

        {error && (
          <div className="mb-5 flex items-start justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
            <span>{error}</span>
            <button aria-label="Dismiss error" className="font-semibold" onClick={() => setError(null)} type="button">
              Dismiss
            </button>
          </div>
        )}

        {isReleaseView ? (
          <div className="panel min-w-0">
            <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading release details...</div>}>
              <ReleaseEditor
                isCreating={isCreating}
                isSaving={isSaving}
                onBackToReleases={backToReleases}
                onCancel={backToReleases}
                onCreate={handleCreate}
                onDelete={handleDelete}
                onSaveInfo={handleSaveInfo}
                onToggleStep={handleToggleStep}
                release={selectedRelease}
              />
            </Suspense>
          </div>
        ) : (
          <section className="release-list-panel panel min-w-0">
            <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">All releases</h2>
                  <p className="mt-1 text-sm text-slate-500">{summary.total} releases in your workspace</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <label className="search-field flex-1">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="m16 16 4 4" />
                  </svg>
                  <input
                    aria-label="Search releases"
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search releases..."
                    value={search}
                  />
                </label>
                <select
                  aria-label="Filter releases by status"
                  className="filter-select"
                  onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                  value={statusFilter}
                >
                  <option value="all">All statuses</option>
                  <option value="planned">Planned</option>
                  <option value="ongoing">In progress</option>
                  <option value="done">Completed</option>
                </select>
              </div>
            </div>

            <ReleaseList
              isLoading={isLoading}
              onDelete={handleDelete}
              onView={viewRelease}
              releases={filteredReleases}
            />
          </section>
        )}

        <footer className="mt-6 flex flex-col gap-1 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>ReleaseCheck · Your checklist, all in one place.</span>
          <span>Changes are saved to your release workspace.</span>
        </footer>
      </main>
      {pendingDeleteRelease && (
        <div
          className="modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isSaving) setPendingDeleteId(null)
          }}
        >
          <section
            aria-describedby="delete-release-description"
            aria-labelledby="delete-release-title"
            aria-modal="true"
            className="confirmation-modal"
            role="dialog"
          >
            <h2 id="delete-release-title">Delete release?</h2>
            <p id="delete-release-description">
              Are you sure you want to delete <strong>{pendingDeleteRelease.name}</strong>? This action cannot be undone.
            </p>
            <div className="confirmation-modal-actions">
              <button
                autoFocus
                className="button-secondary"
                disabled={isSaving}
                onClick={() => setPendingDeleteId(null)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="button-danger"
                disabled={isSaving}
                onClick={() => void confirmDelete()}
                type="button"
              >
                {isSaving ? 'Deleting...' : 'Delete release'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function SummaryCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="summary-card">
      <span className={`summary-dot summary-dot-${accent}`} />
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      </div>
    </div>
  )
}

export default App
