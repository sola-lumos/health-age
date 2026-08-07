import { useLayoutEffect } from 'react'
import './App.css'
import { AppShell } from './components/AppShell'
import { AboutYouScreen } from './features/assessment/AboutYouScreen'
import { WelcomeScreen } from './features/assessment/WelcomeScreen'
import { HealthContextScreen } from './features/health-context/HealthContextScreen'
import { useJourneyController } from './features/journey/useJourneyController'
import { ChooseActionScreen } from './features/recommendations/ChooseActionScreen'
import { SavingsGoalScreen } from './features/savings/SavingsGoalScreen'

export default function App() {
  const journey = useJourneyController()

  useLayoutEffect(() => {
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus()
  }, [journey.screen])

  const renderScreen = () => {
    if (journey.screen === 'welcome') {
      return (
        <WelcomeScreen
          onStart={journey.start}
          onViewGoal={journey.viewGoal}
          activeGoal={journey.activeGoal}
          sourceStatus={journey.sourceStatus}
          sources={journey.sources}
          health={journey.health}
        />
      )
    }

    if (journey.screen === 'assessment') {
      return (
        <AboutYouScreen
          draft={journey.draft}
          onDraftChange={journey.updateDraft}
          onSubmit={(request) => void journey.submitAssessment(request)}
          submitting={journey.submitting}
          requestError={journey.requestError}
        />
      )
    }

    if (journey.screen === 'context' && journey.assessment) {
      return (
        <HealthContextScreen
          assessment={journey.assessment}
          sources={journey.sources}
          onContinue={journey.continueToAction}
        />
      )
    }

    if (journey.screen === 'action' && journey.assessment) {
      return (
        <ChooseActionScreen
          assessment={journey.assessment}
          sources={journey.sources}
          selectedRecommendationId={journey.selectedRecommendationId}
          selectedBehaviour={journey.selectedBehaviour}
          onRecommendationChange={journey.selectRecommendation}
          onBehaviourChange={journey.selectBehaviour}
          onContinue={journey.continueToSavings}
        />
      )
    }

    return (
      <SavingsGoalScreen
        behaviour={journey.selectedBehaviour}
        recommendation={journey.selectedRecommendation}
        existingGoal={journey.activeGoal}
        onGoalSaved={journey.goalSaved}
      />
    )
  }

  return (
    <AppShell
      step={journey.step}
      onBack={journey.canGoBack ? journey.goBack : undefined}
    >
      {renderScreen()}
    </AppShell>
  )
}
