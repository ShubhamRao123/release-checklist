export type ReleaseStatus = 'planned' | 'ongoing' | 'done'

export type ReleaseStep = {
  id: string
  name: string
  completed: boolean
}

export type Release = {
  id: string
  name: string
  date: string
  status: ReleaseStatus
  additionalInfo: string | null
  steps: ReleaseStep[]
}
