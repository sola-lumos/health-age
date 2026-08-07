import { useEffect, useMemo, useRef, useState } from 'react'
import { messages } from '../../content/en'
import {
  getHealth,
  getSources,
  submitAssessment as submitAssessmentRequest,
} from '../../services/api'
import { loadActiveGoal } from '../../services/goalStorage'
import type {
  ActiveGoalV1,
  AssessmentDraft,
  AssessmentRequest,
  AssessmentResponse,
  HealthResponse,
  SavingsBehaviourId,
  SourceEntry,
} from '../../types'

export type JourneyScreen =
  | 'welcome'
  | 'assessment'
  | 'context'
  | 'action'
  | 'savings'

const screenStep: Record<JourneyScreen, number> = {
  welcome: 1,
  assessment: 2,
  context: 3,
  action: 4,
  savings: 5,
}

const initialDraft: AssessmentDraft = {
  age: '',
  datasetSex: '',
  tobaccoUse: '',
  alcoholDaysPerWeek: '',
  physicalActivityDaysPerWeek: '',
  fruitVegetableServingsPerDay: '',
  sugaryDrinkDaysPerWeek: '',
}

function isSavingsBehaviour(value: string): value is SavingsBehaviourId {
  return ['tobacco_products', 'alcohol', 'sugary_drinks'].includes(value)
}

export function useJourneyController() {
  const [screen, setScreen] = useState<JourneyScreen>('welcome')
  const [draft, setDraft] = useState<AssessmentDraft>(initialDraft)
  const [assessment, setAssessment] = useState<AssessmentResponse>()
  const [submitting, setSubmitting] = useState(false)
  const [requestError, setRequestError] = useState<string>()
  const [selectedRecommendationId, setSelectedRecommendationId] =
    useState<string>()
  const [selectedBehaviour, setSelectedBehaviour] =
    useState<SavingsBehaviourId>()
  const [activeGoal, setActiveGoal] = useState<ActiveGoalV1>()
  const [sources, setSources] = useState<SourceEntry[]>([])
  const [sourceStatus, setSourceStatus] = useState<
    'loading' | 'loaded' | 'unavailable'
  >('loading')
  const [health, setHealth] = useState<HealthResponse>()
  const assessmentRequestId = useRef(0)

  useEffect(() => {
    const stored = loadActiveGoal()
    if (stored.status === 'loaded') setActiveGoal(stored.goal)

    void getHealth().then(setHealth).catch(() => undefined)
    void getSources()
      .then((response) => {
        setSources(response.sources)
        setSourceStatus(
          response.registryStatus === 'available' ? 'loaded' : 'unavailable',
        )
      })
      .catch(() => setSourceStatus('unavailable'))
  }, [])

  const selectedRecommendation = useMemo(
    () =>
      assessment?.recommendations.find(
        (recommendation) => recommendation.id === selectedRecommendationId,
      ),
    [assessment, selectedRecommendationId],
  )

  const start = () => {
    if (screen === 'welcome') setScreen('assessment')
  }

  const submitAssessment = async (request: AssessmentRequest) => {
    if (screen !== 'assessment') return
    const requestId = ++assessmentRequestId.current
    setSubmitting(true)
    setRequestError(undefined)
    try {
      const response = await submitAssessmentRequest(request)
      if (assessmentRequestId.current !== requestId) return
      setAssessment(response)
      setSelectedRecommendationId(undefined)
      setSelectedBehaviour(undefined)
      setScreen('context')
    } catch {
      if (assessmentRequestId.current !== requestId) return
      setRequestError(messages.assessment.requestError)
    } finally {
      if (assessmentRequestId.current === requestId) setSubmitting(false)
    }
  }

  const goBack = () => {
    const previous: Partial<Record<JourneyScreen, JourneyScreen>> = {
      assessment: 'welcome',
      context: 'assessment',
      action: 'context',
      savings: assessment ? 'action' : 'welcome',
    }
    const destination = previous[screen]
    if (destination) {
      if (screen === 'assessment') {
        assessmentRequestId.current += 1
        setSubmitting(false)
        setRequestError(undefined)
      }
      setScreen(destination)
    }
  }

  const viewGoal = () => {
    if (screen !== 'welcome' || !activeGoal) return
    if (
      activeGoal?.action.kind === 'savings_target' &&
      isSavingsBehaviour(activeGoal.action.id)
    ) {
      setSelectedBehaviour(activeGoal.action.id)
    }
    setScreen('savings')
  }

  const continueToAction = () => {
    if (screen === 'context' && assessment) setScreen('action')
  }

  const continueToSavings = (withSavings: boolean) => {
    if (screen !== 'action' || !assessment) return
    if (!withSavings) setSelectedBehaviour(undefined)
    setScreen('savings')
  }

  return {
    screen,
    step: screenStep[screen],
    draft,
    assessment,
    submitting,
    requestError,
    selectedRecommendationId,
    selectedRecommendation,
    selectedBehaviour,
    activeGoal,
    sources,
    sourceStatus,
    health,
    canGoBack: screen !== 'welcome',
    start,
    submitAssessment,
    goBack,
    viewGoal,
    continueToAction,
    selectRecommendation: setSelectedRecommendationId,
    selectBehaviour: setSelectedBehaviour,
    continueToSavings,
    goalSaved: setActiveGoal,
    updateDraft: setDraft,
  }
}
