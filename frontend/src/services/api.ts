import type {
  AssessmentRequest,
  AssessmentResponse,
  SavingsRequest,
  SavingsResponse,
  SourceRegistryResponse,
} from '../types'

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function requestJson<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  if (!response.ok) {
    let detail = `Request failed with status ${response.status}.`
    try {
      const body = (await response.json()) as { detail?: unknown }
      if (typeof body.detail === 'string') {
        detail = body.detail
      }
    } catch {
      // Preserve the status-based message when the response is not JSON.
    }
    throw new ApiError(detail, response.status)
  }

  return (await response.json()) as T
}

export function getSources(): Promise<SourceRegistryResponse> {
  return requestJson<SourceRegistryResponse>('/api/sources')
}

export function submitAssessment(
  request: AssessmentRequest,
): Promise<AssessmentResponse> {
  return requestJson<AssessmentResponse>('/api/assessment', {
    method: 'POST',
    body: JSON.stringify(request),
  })
}

export function calculateSavings(
  request: SavingsRequest,
): Promise<SavingsResponse> {
  return requestJson<SavingsResponse>('/api/savings', {
    method: 'POST',
    body: JSON.stringify(request),
  })
}

export interface PopulationTrends {
  trend: {
    female: TrendPoint[]
    male: TrendPoint[]
    both: TrendPoint[]
  }
  ethnicity2024: Record<string, number>
  stats: {
    female2024: TrendPoint | null
    male2024: TrendPoint | null
    female2000: TrendPoint | null
    male2000: TrendPoint | null
    dataSource: string
    licence: string
  }
}

export interface TrendPoint {
  year: number
  abs: number
  rate: number
}

export function fetchPopulationTrends(): Promise<PopulationTrends> {
  return requestJson<PopulationTrends>('/api/population-trends')
}
