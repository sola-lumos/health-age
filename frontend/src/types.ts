export type DatasetSex = 'female' | 'male'

export type TobaccoUse = 'never' | 'former' | 'current'

export interface LifestyleAnswers {
  tobacco_use: TobaccoUse
  alcohol_days_per_week: number
  physical_activity_days_per_week: number
  fruit_vegetable_servings_per_day: number
  sugary_drink_days_per_week: number
}

export interface AssessmentRequest {
  age: number
  dataset_sex: DatasetSex
  lifestyle_answers: LifestyleAnswers
}

export interface PopulationContext {
  status: 'available' | 'unavailable'
  title: string
  summary: string | null
  value: number | null
  unit: string | null
  data_as_of: string | null
  source_id: string | null
  limitation: string
  reason: string | null
}

export interface LifestyleFlag {
  id: string
  area: string
  title: string
  explanation: string
  source_ids: string[]
  recommendation_id: string
}

export interface Recommendation {
  id: string
  title: string
  explanation: string
  steps: string[]
  source_ids: string[]
}

export interface UnavailableFeature {
  id: string
  title: string
  explanation: string
  source_ids: string[]
}

export type SavingsBehaviourId =
  | 'tobacco_products'
  | 'alcohol'
  | 'sugary_drinks'

export interface AssessmentResponse {
  population_context: PopulationContext
  lifestyle_flags: LifestyleFlag[]
  recommendations: Recommendation[]
  unavailable_features: UnavailableFeature[]
  eligible_savings_behaviours: SavingsBehaviourId[]
}

export interface SavingsRequest {
  behaviour: SavingsBehaviourId
  current_weekly: number
  target_weekly: number
  replacement_weekly: number
}

export interface SavingsPeriod {
  gross: number
  replacement: number
  net: number
}

export interface SavingsResponse {
  behaviour: SavingsBehaviourId
  label: 'net_savings' | 'additional_investment' | 'break_even'
  periods: {
    weekly: SavingsPeriod
    monthly: SavingsPeriod
    annual: SavingsPeriod
  }
}

export interface SourceEntry {
  id: string
  title: string
  publisher: string
  landingPageUrl: string | null
  downloadUrl: string | null
  licence: string
  dataAsOf: string | null
  retrievedAt: string | null
  sha256: string | null
  enabledFeatures: string[]
  approvalStatus:
    | 'approved'
    | 'pending_mentor_approval'
    | 'identified_not_snapshotted'
    | 'rejected'
  snapshotPath: string | null
  runtimeStatus:
    | 'enabled'
    | 'disabled'
    | 'pending_mentor_approval'
    | 'snapshot_missing'
    | 'checksum_missing'
    | 'checksum_mismatch'
    | 'invalid_snapshot_path'
  availableFeatures: string[]
}

export interface SourceRegistryResponse {
  sources: SourceEntry[]
  registryStatus: 'available' | 'unavailable'
  reason: string | null
}

export interface HealthResponse {
  status: string
  version: string
}

export interface AssessmentDraft {
  age: string
  datasetSex: '' | DatasetSex
  tobaccoUse: '' | TobaccoUse
  alcoholDaysPerWeek: string
  physicalActivityDaysPerWeek: string
  fruitVegetableServingsPerDay: string
  sugaryDrinkDaysPerWeek: string
}

export interface ActiveGoalV1 {
  schema_version: 1
  saved_at: string
  action: {
    id: string
    label: string
    kind: 'health_action' | 'savings_target'
  }
  weekly_target: string
  target_date: string
  savings_snapshot?: SavingsResponse
}
