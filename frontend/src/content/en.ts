export const messages = {
  appName: 'MAHA',
  appNameExpanded: 'Middle Age Health Action',
  common: {
    back: 'Back',
    retry: 'Retry',
    loading: 'Loading…',
    required: 'This field is required.',
    evidence: 'Evidence sources',
    dataSource: 'Data source',
    dataSources: 'Data sources',
    viewSource: 'View source',
    sourceAttributionUnavailable: 'Attribution unavailable.',
    notDiagnosis:
      'Educational population context and lifestyle awareness only — not a diagnosis or personal disease probability.',
  },
  welcome: {
    eyebrow: 'Health choices, made tangible',
    title: 'Middle Age Health Action Mentor',
    intro:
      'Review Malaysian population context, reflect on five lifestyle areas, and see what changing one spending habit could mean for your weekly budget.',
    populationTitle: 'Population context',
    populationCopy:
      'Open-data insight shown separately from your lifestyle answers.',
    lifestyleTitle: 'Lifestyle awareness',
    lifestyleCopy:
      'Tobacco, alcohol, physical activity, fruit and vegetables, and sugary drinks.',
    savingsTitle: 'Direct savings',
    savingsCopy:
      'Your weekly spending inputs, projected without interest or investment returns.',
    start: 'Start assessment',
    activeGoalTitle: 'Active goal on this device',
    viewGoal: 'View saved goal',
    populationChartsLoading: 'Loading Malaysia population charts…',
    populationChartsUnavailable:
      'Malaysia population charts could not be loaded right now.',
    populationChartsRetry: 'Retry charts',
  },
  assessment: {
    eyebrow: 'Step 2 of 5',
    title: 'A short lifestyle check',
    intro:
      'These answers describe reported frequency or amount only. They are not a clinical assessment.',
    demographics: 'About you',
    lifestyle: 'Five lifestyle areas',
    age: 'Age',
    sex: 'Sex category used by the dataset',
    female: 'Female',
    male: 'Male',
    tobacco: 'Tobacco use status',
    tobaccoNever: 'Never used',
    tobaccoFormer: 'Former use',
    tobaccoCurrent: 'Current use',
    alcoholDays: 'Days with alcohol in a usual week',
    physicalActivityDays: 'Days with physical activity in a usual week',
    fruitVegetableServings: 'Fruit and vegetable servings on a usual day',
    fruitVegetableServingsHint:
      '1 serving ≈ 1 medium fruit or ½ cup cooked vegetables. WHO recommends ≥5 servings/day.',
    sugaryDrinkDays: 'Days with sugary drinks in a usual week',
    submit: 'Review my context',
    ageError: 'Enter an age from 40 to 60.',
    sexError: 'Select the sex category used by the dataset.',
    tobaccoError: 'Select the option that describes your tobacco use.',
    frequencyError: 'Enter a whole number from 0 to 7.',
    servingsError: 'Enter a number from 0 to 20.',
    requestError:
      'We could not review your context. Your answers are still on this screen; retry when the backend is available.',
  },
  context: {
    eyebrow: 'Step 3 of 5',
    title: 'Your health context',
    population: 'Malaysia population data',
    lifestyle: 'What your answers mean',
    statistics: 'Related Malaysia statistic',
    populationLabel: 'Population data',
    whoEstimateLabel: 'WHO estimate for Malaysia',
    associatedConditions: 'Conditions linked to tobacco',
    featureUnavailable: 'Feature unavailable',
    populationUnavailable:
      'Population data could not be loaded right now. You can continue without it.',
    noFlagsTitle: 'No lifestyle results available',
    noFlags: 'We do not have enough approved evidence to interpret your answers yet.',
    mortalityMethodLabel: 'How this number was selected',
    mortalityMethod:
      'It comes from the verified DOSM dataset for the sex selected. It is not a personal risk score.',
    separation:
      'See what your answers mean. These results are general information, not a diagnosis.',
    choose: 'Choose my first action',
  },
  action: {
    eyebrow: 'Step 4 of 5',
    title: 'Choose one realistic next step',
    available: 'Evidence-supported actions',
    noneTitle: 'No recommendation available',
    none:
      'No health recommendation is enabled from the currently approved sources. You can still continue with a direct savings goal.',
    savings: 'Separate savings behaviour',
    savingsCopy:
      'These choices come only from spending-linked behaviours you reported using. They do not change or rank the health information above.',
    noSavings:
      'No spending-linked behaviour was reported, so there is no direct savings calculation for this session.',
    continue: 'Continue to savings and goal',
    skip: 'Continue without a calculation',
  },
  savings: {
    eyebrow: 'Step 5 of 5',
    title: 'See what this change could mean',
    directSavings: 'Direct behaviour savings',
    projectionLabel: 'Financial projection',
    forBehaviour: 'For',
    resultLabel: 'Calculation result',
    tableLabel: 'Savings projection',
    periodsTitle: 'Weekly, monthly and annual',
    emptyResult: 'Your calculation will appear here.',
    period: 'Period',
    current: 'Current weekly spending',
    target: 'Target weekly spending',
    replacement: 'Healthier replacement cost each week (optional)',
    moneyHint: 'RM amount, zero or more, with up to two decimal places.',
    calculate: 'Calculate direct savings',
    gross: 'Gross reduction',
    replacementLabel: 'Replacement cost',
    net: 'Net result',
    weekly: 'Weekly',
    monthly: 'Monthly',
    annual: 'Annual',
    positive: 'Potential direct savings',
    investment: 'Additional investment in the healthier change',
    noChange: 'No net financial change',
    exclusions:
      'Projection excludes interest, investment returns, medical costs, productivity and guaranteed outcomes.',
    moneyError: 'Enter a valid RM amount with up to two decimal places.',
    targetError:
      'Target weekly spending cannot be higher than current weekly spending for this reduction scenario.',
    calculationError:
      'The calculation could not be completed. Check the backend and retry.',
    noCalculator:
      'Review complete. No eligible spending behaviour was selected, so this session has no savings projection or active goal.',
  },
  goal: {
    title: 'One active goal',
    spendingTargetSuffix: 'spending target',
    storageEyebrow: 'Stored on this browser',
    action: 'Goal focus',
    weeklyTarget: 'Weekly behavioural target',
    weeklyTargetPlaceholder: 'Example: choose water on 3 weekdays',
    targetDate: 'Target date',
    save: 'Save goal on this device',
    saved: 'Your active goal was saved on this device.',
    replaced: 'Your previous active goal was replaced on this device.',
    saveFailed:
      'Your goal is shown here but could not be saved in this browser.',
    localOnly:
      'Browser-only storage. Assessment answers are not saved and there is no account.',
    weeklyTargetError: 'Describe a weekly behavioural target.',
    targetDateError: 'Choose a target date.',
    existing: 'Currently saved goal',
    targetDateDisplay: 'Target date',
  },
  behaviours: {
    tobacco_products: 'Tobacco products',
    alcohol: 'Alcohol',
    sugary_drinks: 'Sugary drinks',
  },
} as const

export type MessageCatalogue = typeof messages
