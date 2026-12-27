import type { Release } from './types'

const endpoint = import.meta.env.VITE_GRAPHQL_URL

type GraphQLResponse<T> = {
  data?: T
  errors?: Array<{ message: string }>
}

async function request<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  if (!endpoint) throw new Error('VITE_GRAPHQL_URL is not configured. Set it in frontend/.env.')

  let response: Response
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    })
  } catch {
    throw new Error(`Could not reach the API at ${endpoint}. Check that the backend is running.`)
  }

  const result = (await response.json()) as GraphQLResponse<T>
  if (!response.ok || result.errors?.length) {
    throw new Error(result.errors?.map((error) => error.message).join('; ') || `API request failed (${response.status}).`)
  }
  if (!result.data) throw new Error('The API returned an empty response.')
  return result.data
}

const releaseFields = `
  id
  name
  date
  status
  additionalInfo
  steps { id name completed }
`

export async function getReleases(): Promise<Release[]> {
  const result = await request<{ releases: Release[] }>(`query ListReleases { releases { ${releaseFields} } }`)
  return result.releases
}

export async function createRelease(name: string, date: string, additionalInfo: string): Promise<Release> {
  const result = await request<{ createRelease: Release }>(
    `mutation CreateRelease($input: CreateReleaseInput!) {
      createRelease(input: $input) { ${releaseFields} }
    }`,
    { input: { name, date, additionalInfo: additionalInfo || null } },
  )
  return result.createRelease
}

export async function updateRelease(id: string, additionalInfo: string): Promise<Release> {
  const result = await request<{ updateRelease: Release }>(
    `mutation UpdateRelease($id: ID!, $input: UpdateReleaseInput!) {
      updateRelease(id: $id, input: $input) { ${releaseFields} }
    }`,
    { id, input: { additionalInfo: additionalInfo || null } },
  )
  return result.updateRelease
}

export async function setReleaseStep(releaseId: string, stepId: string, completed: boolean): Promise<Release> {
  const result = await request<{ setReleaseStep: Release }>(
    `mutation SetReleaseStep($releaseId: ID!, $stepId: ID!, $completed: Boolean!) {
      setReleaseStep(releaseId: $releaseId, stepId: $stepId, completed: $completed) { ${releaseFields} }
    }`,
    { releaseId, stepId, completed },
  )
  return result.setReleaseStep
}

export async function deleteRelease(id: string): Promise<void> {
  const result = await request<{ deleteRelease: boolean }>(
    'mutation DeleteRelease($id: ID!) { deleteRelease(id: $id) }',
    { id },
  )
  if (!result.deleteRelease) throw new Error('This release could not be found and was not deleted.')
}
