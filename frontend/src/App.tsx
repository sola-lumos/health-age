import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import './App.css'
import { AppShell } from './components/AppShell'
import { messages } from './content/en'
import { AboutYouScreen } from './features/assessment/AboutYouScreen'
import { WelcomeScreen } from './features/assessment/WelcomeScreen'
import { HealthContextScreen } from './features/health-context/HealthContextScreen'
import { ChooseActionScreen } from './features/recommendations/ChooseActionScreen'
import { SavingsGoalScreen } from './features/savings/SavingsGoalScreen'
import { getHealth, getSources, submitAssessment } from './services/api'
import { loadActiveGoal } from './services/goalStorage'
import type {
  ActiveGoalV1,
  AssessmentDraft,
  AssessmentRequest,
  AssessmentResponse,
  HealthResponse,
  SavingsBehaviourId,
  SourceEntry,
} from './types'

type Screen = 'welcome' | 'assessment' | 'context' | 'action' | 'savings'

const screenStep: Record<Screen, number> = {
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

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome')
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

  useLayoutEffect(() => {
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus()
  }, [screen])

  const selectedRecommendation = useMemo(
    () =>
      assessment?.recommendations?.find(
        (recommendation) => recommendation.id === selectedRecommendationId,
      ),
    [assessment, selectedRecommendationId],
  )

  const handleAssessment = async (request: AssessmentRequest) => {
    setSubmitting(true)
    setRequestError(undefined)
    try {
      const response = await submitAssessment(request)
      setAssessment(response)
      setSelectedRecommendationId(undefined)
      setSelectedBehaviour(undefined)
      setScreen('context')
    } catch {
      setRequestError(messages.assessment.requestError)
    } finally {
      setSubmitting(false)
    }
  }

  const handleBack = () => {
    const previous: Partial<Record<Screen, Screen>> = {
      assessment: 'welcome',
      context: 'assessment',
      action: 'context',
      savings: assessment ? 'action' : 'welcome',
    }
    const destination = previous[screen]
    if (destination) setScreen(destination)
  }

  const handleViewGoal = () => {
    if (
      activeGoal?.action.kind === 'savings_target' &&
      isSavingsBehaviour(activeGoal.action.id)
    ) {
      setSelectedBehaviour(activeGoal.action.id)
    }
    setScreen('savings')
  }

  const renderScreen = () => {
    if (screen === 'welcome') {
      return (
        <WelcomeScreen
          onStart={() => setScreen('assessment')}
          onViewGoal={handleViewGoal}
          activeGoal={activeGoal}
          sourceStatus={sourceStatus}
          sources={sources}
          health={health}
        />
      )
    }

    if (screen === 'assessment') {
      return (
        <AboutYouScreen
          draft={draft}
          onDraftChange={setDraft}
          onSubmit={(request) => void handleAssessment(request)}
          submitting={submitting}
          requestError={requestError}
        />
      )
    }

    if (screen === 'context' && assessment) {
      return (
        <HealthContextScreen
          assessment={assessment}
          sources={sources}
          onContinue={() => setScreen('action')}
        />
      )
    }

    if (screen === 'action' && assessment) {
      return (
        <ChooseActionScreen
          assessment={assessment}
          sources={sources}
          selectedRecommendationId={selectedRecommendationId}
          selectedBehaviour={selectedBehaviour}
          onRecommendationChange={setSelectedRecommendationId}
          onBehaviourChange={setSelectedBehaviour}
          onContinue={(withSavings) => {
            if (!withSavings) setSelectedBehaviour(undefined)
            setScreen('savings')
          }}
        />
      )
    }

    return (
      <SavingsGoalScreen
        behaviour={selectedBehaviour}
        recommendation={selectedRecommendation}
        existingGoal={activeGoal}
        onGoalSaved={setActiveGoal}
      />
    )
  }

  return (
    <AppShell
      step={screenStep[screen]}
      onBack={screen === 'welcome' ? undefined : handleBack}
    >
      {renderScreen()}
    </AppShell>
  )
}
