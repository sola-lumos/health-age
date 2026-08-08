# MAHA — User Guide

> Middle Age Health Action
> A health awareness and behaviour-savings tool for Malaysian adults aged 40–60
> Version: 0.1.0 | Last Updated: 2026-08-08

---

## 1. Product Overview

### 1.1 What is MAHA?

MAHA (Middle Age Health Action) is an educational health-awareness tool that helps Malaysian adults aged 40–60 turn **one health-aware choice** into a **concrete direct-spending projection**.

It is not a clinical diagnostic tool, nor a financial investment product. It provides population health context based on open data, lifestyle self-reflection, and a direct savings projection after changing one spending habit.

### 1.2 Key Features

- **No registration required**: No account, no password, no personal data collection
- **Data transparency**: All health data sources are publicly verifiable with clear licences
- **Self-directed**: You decide which behaviour change to focus on
- **Privacy-first**: Assessment answers exist only in the current session and are never persisted
- **Mobile-first**: Works on phones, tablets, and desktops

### 1.3 Scope

| Included ✓ | Explicitly Excluded ✗ |
|------------|------------------------|
| Age and dataset-compatible sex | Clinical diagnosis or personal disease probability |
| Five lifestyle areas with validation | Clinical measurements or medical history |
| All evidence-supported flags shown separately | Health scores or ranked lifestyle risks |
| One chosen action with 2–3 practical steps | Healthcare-cost and productivity projections |
| Gross, replacement, and net direct savings | Investment returns or compound growth |
| Weekly, monthly, and annual projections | Accounts, databases, cross-device sync |
| One browser-stored goal | Web scraping or unlicensed data |

---

## 2. Journey Overview

MAHA uses a **five-step progressive journey** design, with each step focusing on one clear question:

```
Step 1  Welcome        →  "What can this tool help me with?"
Step 2  About You      →  "What does my basic situation look like?"
Step 3  Health Context →  "What does the data say about my health context?"
Step 4  Choose Action  →  "Where can I start making a change?"
Step 5  Savings & Goal →  "What does my change mean financially?"
```

Each step displays a progress bar showing your current position (Step X of 5), and all steps support going back to the previous one.

---

## 3. Screen-by-Screen Guide

### Step 1: Welcome

**Screen layout**:

```
┌──────────────────────────────────────┐
│  MAHA  Middle Age Health Action       │
│                        Malaysia 40-60 │
│  Step 1 of 5 ────────────────── 20%  │
├──────────────────────────────────────┤
│                                      │
│  Health choices, made tangible       │
│                                      │
│  Make one healthier choice           │
│  feel financially real               │
│                                      │
│  Review Malaysian population         │
│  context, reflect on five lifestyle  │
│  areas, and see what changing one    │
│  spending habit could mean.           │
│                                      │
│  [→ Start assessment]               │
│                                      │
│  ┌────────┐ ┌────────┐ ┌────────┐   │
│  │ 01     │ │ 02     │ │ 03     │   │
│  │Pop.    │ │Lifestyle│ │Direct  │   │
│  │context │ │awareness│ │savings │   │
│  └────────┘ └────────┘ └────────┘   │
│                                      │
│  If a saved goal exists:             │
│  ┌─ Active goal ──────────────────┐  │
│  │  [Goal summary] [View saved]   │  │
│  └────────────────────────────────┘  │
│                                      │
│  ℹ️ Educational tool — not a          │
│    clinical diagnosis                │
└──────────────────────────────────────┘
```

**Instructions**:
1. Read the three value cards to understand the tool's three core functions: population context, lifestyle awareness, and direct savings
2. Click **"Start assessment"** to begin
3. If you previously saved a goal on this device, you can click **"View saved goal"** to jump directly to step 5

### Step 2: About You

**Screen layout**:

```
┌──────────────────────────────────────┐
│  Step 2 of 5 ────────────────── 40%  │
├──────────────────────────────────────┤
│  A short lifestyle check             │
│                                      │
│  These answers describe frequency or │
│  amount only — not a clinical        │
│  assessment.                          │
│                                      │
│  About you                           │
│  ┌─ Age ──────────────────────────┐  │
│  │  Enter a number from 40 to 60  │  │
│  └────────────────────────────────┘  │
│  ┌─ Sex category ────────────────┐  │
│  │  Select Female or Male        │  │
│  └────────────────────────────────┘  │
│                                      │
│  Five lifestyle areas                │
│  ┌─ Tobacco use status ──────────┐  │
│  │  Never / Former / Current     │  │
│  └────────────────────────────────┘  │
│  ┌─ Days with alcohol ───────────┐  │
│  │  Days per week (0-7)          │  │
│  └────────────────────────────────┘  │
│  ┌─ Days with physical activity ─┐  │
│  │  Days per week (0-7)          │  │
│  └────────────────────────────────┘  │
│  ┌─ Fruit & vegetable servings ──┐  │
│  │  Servings per day (0-20)      │  │
│  └────────────────────────────────┘  │
│  ┌─ Days with sugary drinks ─────┐  │
│  │  Days per week (0-7)          │  │
│  └────────────────────────────────┘  │
│                                      │
│  [→ Review my context]              │
└──────────────────────────────────────┘
```

**Field rules**:

| Field | Input Rules | Validation |
|-------|------------|------------|
| Age | Enter a number between 40 and 60 | Out of range prompts: Enter a number from 40 to 60 |
| Sex | Select Female or Male | Required |
| Tobacco use | Select Never / Former / Current | Required |
| Alcohol days | Enter an integer 0–7 | Out of range error |
| Physical activity | Enter an integer 0–7 | Out of range error |
| Fruit & vegetables | Enter a number 0–20 | Out of range error |
| Sugary drinks | Enter an integer 0–7 | Out of range error |

If submission fails, form data is preserved on the page. Click **"Retry"** to try again.

### Step 3: Health Context

**Screen layout**:

```
┌──────────────────────────────────────┐
│  Step 3 of 5 ────────────────── 60%  │
├──────────────────────────────────────┤
│  See the evidence clearly             │
│                                      │
│  Malaysian mortality context          │
│  ┌──────────────────────────────────┐ │
│  │ ⚠ Awaiting mentor licence       │ │
│  │   approval — mortality data not  │ │
│  │   yet displayed                  │ │
│  │   [Source link]                  │ │
│  └──────────────────────────────────┘ │
│                                      │
│  Lifestyle observations               │
│  ┌─ ✅ Physical activity ─────────┐  │
│  │  Meets guideline recommendation│  │
│  │  [Evidence] [Source]           │  │
│  └────────────────────────────────┘  │
│  ┌─ ⚠ Fruit & vegetables ────────┐  │
│  │  Below recommended intake     │  │
│  │  [Evidence] [Source]           │  │
│  └────────────────────────────────┘  │
│                                      │
│  All flags are shown separately,     │
│  never ranked or combined.            │
│                                      │
│  [→ Choose my first action]          │
└──────────────────────────────────────┘
```

**Content explanation**:

- **Top section**: Malaysian population mortality data (based on official public data, not personal risk prediction)
- **Bottom section**: Lifestyle observation flags compared against health guidelines, based on your answers
  - Green flag (✅): Meets or exceeds guideline recommendations
  - Amber flag (⚠️): Below guideline recommended levels
- All flags are shown **separately, never ranked or combined** into a composite score
- Each flag includes a link to its data source

**Important**: If a data source has not yet received mentor approval, the corresponding data will display as "unavailable" — no fake data will be shown.

### Step 4: Choose Action

**Screen layout**:

```
┌──────────────────────────────────────┐
│  Step 4 of 5 ────────────────── 80%  │
├──────────────────────────────────────┤
│  Choose one realistic next step       │
│                                      │
│  Evidence-supported actions          │
│  ┌─ ✅ Increase fruit & veg ──────┐  │
│  │  Why this may help:            │  │
│  │  Brief explanation linked to   │  │
│  │  openly licensed evidence      │  │
│  │  Practical steps:              │  │
│  │  1. Start with a small step    │  │
│  │  2. Set a realistic target     │  │
│  │  3. How to maintain it         │  │
│  │  [Source]                      │  │
│  └────────────────────────────────┘  │
│                                      │
│  Separate savings behaviour          │
│  ┌─ ✅ Sugary drinks ────────────┐  │
│  │  Independent of health advice │  │
│  └────────────────────────────────┘  │
│  ┌─ ○ Tobacco products ──────────┐  │
│  └────────────────────────────────┘  │
│  ┌─ ○ Alcohol ───────────────────┐  │
│  └────────────────────────────────┘  │
│                                      │
│  [→ Continue to savings and goal]    │
│  [→ Continue without a calculation]  │
└──────────────────────────────────────┘
```

**Instructions**:

- **Top**: Choose one evidence-based health recommendation as your first action step
  - Each recommendation includes: rationale, 2–3 practical steps, and evidence source
- **Bottom**: Choose one spending behaviour for direct savings calculation
  - Only shows behaviours you reported as "currently using" in step 2 (tobacco, alcohol, sugary drinks)
  - Savings behaviour and health recommendation are **completely independent** of each other
- If no eligible behaviour is available, you can skip the savings calculation and proceed directly to step 5

### Step 5: Savings & Goal

**Screen layout**:

```
┌──────────────────────────────────────┐
│  Step 5 of 5 ───────────────── 100%  │
├──────────────────────────────────────┤
│  See what this change could mean      │
│                                      │
│  Direct behaviour savings            │
│  For: Sugary drinks                  │
│                                      │
│  ┌─ Current weekly spending ──────┐  │
│  │  RM 30.00                      │  │
│  └────────────────────────────────┘  │
│  ┌─ Target weekly spending ───────┐  │
│  │  RM 10.00                      │  │
│  └────────────────────────────────┘  │
│  ┌─ Healthier replacement cost ───┐  │
│  │  RM 5.00                       │  │
│  └────────────────────────────────┘  │
│                                      │
│  [Calculate direct savings]          │
│                                      │
│  ┌─────────────────────────────────┐ │
│  │          Gross Replace.   Net   │ │
│  │ Weekly   RM 20   RM 5    RM 15 │ │
│  │ Monthly  RM 87   RM 22   RM 65 │ │
│  │ Annual   RM 1040 RM 260  RM 780│ │
│  └─────────────────────────────────┘ │
│                                      │
│  One active goal                     │
│  ┌─ Goal focus ───────────────────┐  │
│  │  Sugary drinks spending target │  │
│  └────────────────────────────────┘  │
│  ┌─ Weekly behavioural target ────┐  │
│  │  e.g. choose water 3 weekdays  │  │
│  └────────────────────────────────┘  │
│  ┌─ Target date ──────────────────┐  │
│  │  Select a target date          │  │
│  └────────────────────────────────┘  │
│                                      │
│  [→ Save goal on this device]        │
│                                      │
│  Browser-only storage. No account.   │
└──────────────────────────────────────┘
```

**Savings calculation rules**:

```
Gross reduction = current weekly spending - target weekly spending
Net savings     = gross reduction - healthier replacement cost
Monthly amount  = weekly amount × 52 ÷ 12
Annual amount   = weekly amount × 52
```

**Result labels**:
- **Net savings**: Net result is positive — changing the habit frees up money
- **Break-even**: Net result is zero — replacement cost equals the amount saved
- **Additional investment**: Net result is negative — the healthier replacement costs more than the amount saved

**Amount input rules**:
- All amounts are in RM (Malaysian Ringgit), accepting up to two decimal places
- Target weekly spending cannot exceed current weekly spending
- Replacement cost can exceed gross savings
- Excludes interest, investment returns, avoided medical costs, or productivity value

**Goal saving notes**:
- Only **one active goal** can be saved per browser
- Saving a new goal **replaces** the previous one
- Goals are stored on this browser only and are never uploaded to a server
- If the browser uses private mode or does not support storage, a failure notice will appear but the calculation results remain visible

---

## 4. Quick Start Guide

### 4.1 Starting the Application

**Prerequisites**: Node.js ≥ 20.19.0

```bash
# 1. Navigate to project directory
cd middle-age-app

# 2. Start the backend (Python virtual environment)
cd backend
uv run uvicorn app.main:create_app --factory --reload --port 8000

# 3. In a new terminal, start the frontend
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173` in your browser.

### 4.2 Typical User Flow

1. **Open the homepage** → read the feature intro → click "Start assessment"
2. **Fill in your info**: age + sex + 5 lifestyle items
3. **Review context**: population data and lifestyle observation flags
4. **Choose an action**: one health action + one savings behaviour
5. **Calculate savings & save goal**

The entire flow takes approximately **3–5 minutes**.

---

## 5. Data Sources

All data used by MAHA comes from publicly available, licensable sources:

| Data Category | Source | Licence |
|---------------|--------|---------|
| Malaysian mortality | Official open statistics (OpenDOSM, etc.) | Awaiting mentor confirmation — CC BY-NC-SA 3.0 IGO |
| Lifestyle guidelines | WHO health guidelines | Awaiting mentor confirmation |
| Lifestyle risk associations | WHO STEPS, etc. | Awaiting mentor confirmation |

Each data point in the interface includes a "View source" link showing the publisher, licence, and data file path.

---

## 6. Privacy & Data Security

### How Your Data Is Handled

| Data Type | Storage Location | Retention | Leaves Your Device? |
|-----------|-----------------|-----------|---------------------|
| Assessment answers | Browser memory only | Cleared when page closes | Yes (submitted to backend for processing but not saved) |
| Savings calculation results | Browser memory only | Cleared when page closes | Yes (backend calculates and returns, does not save) |
| Saved goal | Browser localStorage | Until manually cleared or replaced | No, purely local storage |

**What is NOT collected**:
- No analytics tracking (Google Analytics, etc.)
- No advertising cookies
- No user profiling
- No personally identifiable information

---

## 7. Frequently Asked Questions

### Q: Why is the mortality data not showing?
A: Some data sources require mentor licence approval before activation. The interface will clearly indicate "awaiting approval" and will not display incomplete or unauthorised data.

### Q: Can I save multiple goals?
A: No. The current version only supports one active goal. Saving a new goal automatically replaces the previous one.

### Q: Does my data sync across devices?
A: No. Goals are saved only in the current browser's localStorage and do not support cross-device synchronisation.

### Q: Can I use the calculation results as investment advice?
A: No. The results are simple direct-savings projections from a single spending behaviour change. They do not include interest, investment returns, compound growth, or any form of financial advice.

### Q: Why are there only three savings behaviour options (tobacco, alcohol, sugary drinks)?
A: These three have clear spending associations. Behaviours like exercise and fruit & vegetable intake, while covered in the assessment, have highly variable individual spending patterns and are not included in the standard savings calculation.

### Q: Where can I find more technical details about the project?
A: Refer to the [MAHA-Frontend-Technical-Documentation.md](./MAHA-Frontend-Technical-Documentation.md) in this directory or [ARCHITECTURE.md](../ARCHITECTURE.md) in the project root.

---

## 8. Design Prototype Reference

This project went through a full prototype design phase before development:

- **Mentor review prototype**: [`docs/prototypes/middle-age-health-action-mentor-prototype.html`](./prototypes/middle-age-health-action-mentor-prototype.html)
  - Contains complete visual mockups for all five screens
  - Demonstrates colour scheme, layout structure, and content hierarchy
  - Includes scope definition (In/Out Scope) and architecture overview
- **Prototype review record**: [`docs/verification/2026-08-02-local-prototype-review.md`](./verification/2026-08-02-local-prototype-review.md)
- **Application screenshots**: [`docs/verification/screenshots/`](./verification/screenshots/)

### Design vs. Implementation Comparison

| Dimension | Prototype | Implementation |
|-----------|-----------|---------------|
| Colour palette | Lime + coral + cream | Simplified to brand green + dark green + white, calmer aesthetic |
| Architecture | Conceptual display | React 19 + Vite 7 + FastAPI |
| Page layout | Phone mockups (5 side-by-side) | Responsive adaptive layout |
| Interaction | Static HTML | Full interactivity (form validation, API calls, state management) |
| Mobile | 1:1 phone simulation | Responsive CSS, 320px–1600px |

The final implementation balances the prototype's educational visual style with production-grade UI standards.
