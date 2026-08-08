# MAHA — Frontend Technical Documentation

> Project: MAHA (Middle Age Health Action)
> Version: 0.1.0
> Last Updated: 2026-08-08

---

## 1. Project Overview

MAHA is an educational health-awareness prototype for Malaysian adults aged 40–60. The frontend is built with React 19 + Vite 7 + TypeScript 5.8, delivering a complete five-step journey with a minimal dependency footprint.

### Core Technology Stack

| Category | Choice | Version |
|----------|--------|---------|
| Framework | React | 19.1 |
| Build Tool | Vite | 7.1 |
| Language | TypeScript (strict) | 5.8 |
| Test Framework | Vitest + Testing Library | 3.2 / 16.3 |
| UI Library | **None** (custom CSS only) | - |
| Router Library | **None** (state-machine driven) | - |
| State Management | **None** (custom Hook) | - |

---

## 2. Directory Structure

```
frontend/
├── index.html                  # HTML entry point
├── package.json                # Dependencies & scripts
├── vite.config.ts              # Vite + Vitest config (incl. API proxy)
├── tsconfig.json               # TS project references root
├── tsconfig.app.json           # App TS config (ES2022, strict)
├── tsconfig.node.json          # Node-side TS config
└── src/
    ├── main.tsx                # React entry (createRoot + ErrorBoundary)
    ├── App.tsx                 # Main app component (journey router)
    ├── App.css                 # Component styles
    ├── index.css               # Global styles (CSS variables, base styles)
    ├── types.ts                # Global TypeScript type definitions
    │
    ├── content/
    │   └── en.ts               # English message catalogue (i18n-ready)
    │
    ├── components/             # Shared UI components
    │   ├── AppShell.tsx         #   App shell (Header / Progress / Footer)
    │   ├── ErrorBoundary.tsx    #   Error boundary
    │   ├── Field.tsx            #   Form field component
    │   └── SourceReferences.tsx #   Source attribution component
    │
    ├── services/               # Infrastructure layer
    │   ├── api.ts               #   HTTP API client (fetch wrapper)
    │   └── goalStorage.ts       #   localStorage goal persistence
    │
    ├── features/               # Feature modules (organised by journey screen)
    │   ├── journey/
    │   │   └── useJourneyController.ts  # Journey state controller (core)
    │   ├── assessment/
    │   │   ├── WelcomeScreen.tsx        # Step 1: Welcome
    │   │   ├── AboutYouScreen.tsx       # Step 2: Assessment form
    │   │   └── assessmentForm.ts        # Form validation logic
    │   ├── health-context/
    │   │   └── HealthContextScreen.tsx  # Step 3: Health context
    │   ├── recommendations/
    │   │   └── ChooseActionScreen.tsx   # Step 4: Choose action
    │   └── savings/
    │       ├── SavingsGoalScreen.tsx    # Step 5: Savings & goal (composed)
    │       ├── SavingsCalculator.tsx    #   Savings calculator
    │       └── GoalForm.tsx             #   Goal form
    │
    └── test/
        └── setup.ts             # Vitest test setup
```

---

## 3. Architecture Design

### 3.1 State-Machine Journey Routing

MAHA does not use a traditional router library (such as react-router). Instead, the `useJourneyController` custom Hook drives a five-step journey state machine:

```
                  ┌─────────────────────────────────────────────────┐
                  │                                                 │
                  ▼                                                 │
  ┌──────────┐  start()  ┌────────────┐  submit   ┌───────────────┐
  │ welcome  │ ────────► │ assessment │ ────────► │    context     │
  │  (1/5)   │ ◄──────── │   (2/5)    │ ◄──────── │    (3/5)       │
  └────┬─────┘  goBack() └────────────┘  goBack() └───────┬───────┘
       │                                                   │
       │ viewGoal()                          continueToAction()
       │                                                   │
       │                                      ┌────────────▼───────┐
       │                                      │      action        │
       │                                      │      (4/5)         │
       │                                      └────────┬───────────┘
       │                                               │
       │                               continueToSavings(withSavings)
       │                                               │
       └───────────────────────────────────────────────┤
                                                       ▼
                                              ┌─────────────────┐
                                              │    savings      │
                                              │    (5/5)        │
                                              └─────────────────┘
```

### 3.2 Component Tree

```
<StrictMode>
  <ErrorBoundary>
    <App>
      <AppShell step={step} onBack={goBack}>
        ├── WelcomeScreen          (screen === 'welcome')
        ├── AboutYouScreen         (screen === 'assessment')
        ├── HealthContextScreen    (screen === 'context')
        ├── ChooseActionScreen     (screen === 'action')
        └── SavingsGoalScreen      (screen === 'savings')
              ├── SavingsCalculator
              └── GoalForm
    </App>
  </ErrorBoundary>
</StrictMode>
```

### 3.3 Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  useJourneyController (single owner of state — the "store") │
│                                                             │
│  state:                                                     │
│    screen, draft, assessment, submitting, requestError,     │
│    selectedRecommendationId, selectedBehaviour, activeGoal, │
│    sources, step, canGoBack                                 │
│                                                             │
│  actions: start, submitAssessment, goBack, viewGoal,        │
│    continueToAction, continueToSavings, selectRecommendation,│
│    selectBehaviour, goalSaved, updateDraft                  │
└───────────┬──────────────────────┬──────────────────────────┘
            │                      │
            ▼                      ▼
    ┌──────────────┐      ┌──────────────────┐
    │  api.ts      │      │  goalStorage.ts  │
    │  (HTTP client)│     │  (localStorage)  │
    └──────┬───────┘      └──────────────────┘
           │
    ┌──────▼───────┐
    │  FastAPI     │
    │  (Backend)   │
    └──────────────┘
```

---

## 4. Core Module Details

### 4.1 Journey State Controller — `useJourneyController`

**File path**: `src/features/journey/useJourneyController.ts`

This is the central state management module for the entire frontend application. It is a custom React Hook that centrally manages:

- **5 screen states**: `welcome` | `assessment` | `context` | `action` | `savings`
- **Assessment draft**: Form data filled by the user in step 2 (string form, unvalidated)
- **Server responses**: Assessment results, source registry
- **User selections**: Recommendation ID, savings behaviour type
- **Local goal**: Active goal saved in the browser
- **Request status**: Submitting, error messages

**Key design decisions**:

1. **Race-condition handling**: Uses `assessmentRequestId` ref to prevent stale async responses from overwriting current state
2. **Back navigation**: `goBack()` maintains a complete back-mapping; resets submission state when returning to the assessment screen
3. **View saved goal**: `viewGoal()` allows direct jump from Welcome to Savings screen

```typescript
// Core state type
export type JourneyScreen = 'welcome' | 'assessment' | 'context' | 'action' | 'savings'

// Exposed interface
{
  screen, step, draft, assessment, submitting, requestError,
  selectedRecommendationId, selectedRecommendation, selectedBehaviour,
  activeGoal, sources, canGoBack,
  start, submitAssessment, goBack, viewGoal, continueToAction,
  selectRecommendation, selectBehaviour, continueToSavings,
  goalSaved, updateDraft
}
```

### 4.2 Type System — `types.ts`

**File path**: `src/types.ts`

Frontend type definitions strictly mirror the backend Pydantic models, forming a cross-tier JSON interface contract:

| Request Type | Description |
|-------------|-------------|
| `AssessmentRequest` | Assessment request: age, sex, 5 lifestyle items |
| `SavingsRequest` | Savings calculation request: behaviour type + 3 RM amounts |
| `AssessmentResponse` | Assessment response: population context + lifestyle flags + recommendations + eligible savings behaviours |
| `SavingsResponse` | Savings response: weekly/monthly/annual × gross/replacement/net |

```typescript
// Key type examples
export interface AssessmentRequest {
  age: number
  dataset_sex: DatasetSex          // 'female' | 'male'
  lifestyle_answers: LifestyleAnswers  // 5 frequency/quantity metrics
}

export interface AssessmentDraft {
  age: string                      // String draft (unvalidated)
  datasetSex: '' | DatasetSex
  tobaccoUse: '' | TobaccoUse
  // ... all as strings
}
```

**Design highlights**:
- `AssessmentDraft` (frontend draft) separated from `AssessmentRequest` (submission request)
- Draft fields are all strings; converted and validated by `assessmentForm.ts` on submission
- Backend Pydantic models are the authoritative source

### 4.3 API Communication Layer — `api.ts`

**File path**: `src/services/api.ts`

A lightweight wrapper around native `fetch`, providing three API calls:

```typescript
// Fetch source registry
getSources(): Promise<SourceRegistryResponse>

// Submit lifestyle assessment
submitAssessment(request: AssessmentRequest): Promise<AssessmentResponse>

// Calculate behaviour savings
calculateSavings(request: SavingsRequest): Promise<SavingsResponse>
```

**Key implementation details**:

- Custom `ApiError` class carries HTTP status code
- `requestJson<T>` generic function handles JSON request/response uniformly
- Automatically sets `Content-Type: application/json` (POST requests only)
- Error responses attempt to parse `{ detail: string }` for detailed error messages
- Vite dev server proxies `/api` to `http://127.0.0.1:8000`

### 4.4 Goal Storage — `goalStorage.ts`

**File path**: `src/services/goalStorage.ts`

Browser `localStorage` wrapper supporting versioned goal persistence:

```typescript
// Storage key
ACTIVE_GOAL_STORAGE_KEY = 'middle-age-health-action.active-goal.v1'

// Load result discriminated union
GoalLoadResult =
  | { status: 'empty' }        // No stored item
  | { status: 'loaded'; goal } // Successfully loaded
  | { status: 'unavailable' }  // Storage unavailable (e.g. private mode)

// Save result
GoalSaveResult = { ok: boolean; replaced: boolean }
```

**Safety design**:
- `isActiveGoalV1()` validates schema version and required fields at runtime
- Storage failures do not re-throw; return `{ ok: false }` instead
- Supports injection of a test Storage adapter (for unit testing)
- Save replaces the existing goal (single-goal strategy)

### 4.5 Form Validation — `assessmentForm.ts`

**File path**: `src/features/assessment/assessmentForm.ts`

Responsible for converting string drafts (`AssessmentDraft`) into validated request bodies (`AssessmentRequest`):

- Age: 40–60 range validation
- Frequency fields: 0–7 range validation
- Servings field: 0–20 range validation
- Sex, tobacco status: required selection validation
- Validation failure returns `Record<string, string>` error mapping

### 4.6 i18n Message Catalogue — `en.ts`

**File path**: `src/content/en.ts`

Single-file message catalogue, structured for future Bahasa Malaysia translation:

```typescript
export const messages = {
  appName: 'MAHA',
  common: { back, retry, loading, ... },
  welcome: { title, intro, start, ... },
  assessment: { title, tobacco, submit, ... },
  context: { title, population, lifestyle, ... },
  action: { title, savings, continue, ... },
  savings: { title, current, calculate, ... },
  goal: { title, save, localOnly, ... },
  behaviours: { tobacco_products, alcohol, sugary_drinks },
}

export type MessageCatalogue = typeof messages  // Type-safe access
```

**Design principle**: All user-facing copy is centrally managed with type-safe key access; inline text is forbidden.

---

## 5. Component Details

### 5.1 App Shell — `AppShell`

**File path**: `src/components/AppShell.tsx`

Shared layout component wrapping all screens:

- **Header**: MAHA brand identity + audience label ("Malaysia · Age 40–60")
- **Progress bar**: Accessible `role="progressbar"`, showing current step and percentage
- **Back button**: Conditionally rendered (hidden on Welcome screen)
- **Footer**: Disclaimer + privacy notice
- **Focus management**: Auto-focuses `[data-screen-heading]` after screen transitions

### 5.2 Error Boundary — `ErrorBoundary`

React error boundary component that catches unhandled render exceptions, displaying a friendly error message and retry button.

### 5.3 Five Journey Screens

| Screen | Component | Core Responsibility |
|--------|-----------|-------------------|
| Welcome (`1/5`) | `WelcomeScreen` | Product intro, three value cards, saved goal entry |
| About You (`2/5`) | `AboutYouScreen` | Demographics form + 5 lifestyle items collection |
| Health Context (`3/5`) | `HealthContextScreen` | Population mortality display + lifestyle flags presented separately |
| Choose Action (`4/5`) | `ChooseActionScreen` | Recommendation selection + independent savings behaviour selection |
| Savings & Goal (`5/5`) | `SavingsGoalScreen` | Savings calculator + goal saving |

---

## 6. Styling System

### 6.1 CSS Variables (Design Tokens)

All style variables are defined in `src/index.css`:

```css
:root {
  --brand:       #99CC33;   /* Martian Green — brand, progress, selection */
  --ink:         #003333;   /* Dark Green — headings, primary text, primary buttons */
  --ink-soft:    #214B49;   /* Secondary strong text */
  --muted:       #526766;   /* Supporting copy */
  --canvas:      #F7F9F3;   /* Page background */
  --paper:       #FFFFFF;   /* Card/form background */
  --brand-soft:  #EEF6DC;   /* Selected-state light background */
  --line:        rgba(0, 51, 51, 0.18);  /* Standard structural border */
  --line-light:  rgba(0, 51, 51, 0.10);  /* Subtle nested-row border */
}
```

### 6.2 Responsive Layout

| Breakpoint | Behaviour |
|------------|-----------|
| `320px` | Minimum supported width |
| `460px` | Audience label hidden, buttons full-width, savings table compact mode |
| `640px` | Two-column regions enabled, shell gutters increase |
| `900px` | Welcome cards three-column, context/savings split layout |
| `1180px` | Content area max-width |

### 6.3 Typography System

- **Font stack**: Inter → system-ui → -apple-system → sans-serif
- **No external dependency on Google Fonts / Web Fonts**
- Weights: `400` / `600` / `700` / `800`
- Headings: sentence case, `clamp(2rem, 6vw, 3.5rem)`
- Spacing scale: `4, 8, 12, 16, 24, 32, 48px`

---

## 7. Development Configuration

### 7.1 Vite Configuration

```typescript
// vite.config.ts
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',  // Proxy to FastAPI in development
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'jsdom',            // Vitest test environment
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
})
```

### 7.2 TypeScript Configuration Highlights

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx"
  }
}
```

Full strict mode and unused variable checking enabled.

### 7.3 NPM Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check + Vite production build |
| `npm run typecheck` | Type-check only (no emit) |
| `npm test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |

---

## 8. Testing Strategy

### 8.1 Testing Toolchain

- **Vitest**: Test runner, compatible with Vite ecosystem
- **@testing-library/react**: Component testing
- **jsdom**: Browser environment simulation
- **@testing-library/user-event**: User interaction simulation

### 8.2 Test Coverage Modules

| Test File | Coverage |
|-----------|----------|
| `App.test.tsx` | Integration test — full journey rendering |
| `useJourneyController.test.ts` | Journey state-machine logic |
| `assessmentForm.test.ts` | Form validation boundary values |
| `SavingsCalculator.test.ts` | Savings calculator interactions |
| `SavingsGoalScreen.test.ts` | Savings/goal integration |
| `GoalForm.test.ts` | Goal form saving |
| `api.test.ts` | API client |
| `goalStorage.test.ts` | Storage validation and fault tolerance |
| `WelcomeScreen.test.ts` | Welcome screen interactions |
| `HealthContextScreen.test.ts` | Health context display |
| `SourceReferences.test.ts` | Source reference display |

---

## 9. Deployment Model

### Development Environment

```
[Browser] ←→ [Vite Dev Server :5173] ←→ [FastAPI :8000]
                  (proxy /api)
```

### Production Deployment

```
[Browser] ←→ [FastAPI Monolithic Service :8000]
                ├── Static files: frontend dist/
                └── API routes: /api/*
```

The backend `create_app()` supports optional mounting of the frontend build output, enabling monolithic deployment without Nginx or CDN.

---

## 10. Coding Conventions & Constraints

### TypeScript
- `strict: true` enabled; implicit `any` forbidden
- `noUnusedLocals` + `noUnusedParameters` active
- Module resolution uses `Bundler` mode
- Cross-tier type changes must update frontend and backend in the same work item

### React
- React 19 function components + Hooks only
- `App.tsx` only dispatches routes; no business logic
- Domain calculations belong in the backend or dedicated service modules
- All UI copy references `content/en.ts`

### Testing
- Test files co-located with source, using `.test.ts(x)` suffix
- Cover happy paths, boundary values, error states, empty states
- API and localStorage layers support injectable adapters

### Security
- Assessment answers exist only in session memory; never persisted
- Frontend does not duplicate backend calculation logic
- Source paths are constrained to the `datasets/` directory
- No analytics tracking, no external submission

---

## 11. Backend Interface Contract

| Method | Endpoint | Request Body | Response Body | Description |
|--------|----------|-------------|---------------|-------------|
| GET | `/api/sources` | - | `SourceRegistryResponse` | Active source registry |
| POST | `/api/assessment` | `AssessmentRequest` | `AssessmentResponse` | Submit lifestyle assessment |
| POST | `/api/savings` | `SavingsRequest` | `SavingsResponse` | Calculate behaviour savings |

All interfaces use JSON format. Backend Pydantic models are the authoritative source and strictly reject extra fields.

---

## Appendix: Dependency Manifest

### Production Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| react | 19.1.1 | UI framework |
| react-dom | 19.1.1 | DOM rendering |

### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| @vitejs/plugin-react | 4.7.0 | Vite React plugin |
| typescript | 5.8.3 | Type checking |
| vite | 7.1.0 | Build tool |
| vitest | 3.2.4 | Test runner |
| @testing-library/react | 16.3.0 | React component testing |
| @testing-library/jest-dom | 6.6.4 | DOM matchers |
| @testing-library/user-event | 14.6.1 | User interaction simulation |
| jsdom | 26.1.0 | DOM environment simulation |
| @types/react | 19.1.9 | React type definitions |
| @types/react-dom | 19.1.7 | ReactDOM type definitions |
