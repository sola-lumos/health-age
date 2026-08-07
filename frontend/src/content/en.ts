export const messages = {
  appName: 'MAHA',
  appNameExpanded: 'Middle Age Health Action',
  common: {
    back: 'Back',
    retry: 'Retry',
    loading: 'Loading…',
    required: 'This field is required.',
    evidence: 'Evidence sources',
    notDiagnosis:
      'Educational population context and lifestyle awareness only — not a diagnosis or personal disease probability.',
  },
  welcome: {
    eyebrow: 'Health choices, made tangible',
    title: 'Make one healthier choice feel financially real',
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
    methodsTitle: 'Method, sources and licences',
    methodsCopy:
      'MAHA uses verified local snapshots. A public source is not available in the app until it is imported, checked, and mapped to a feature.',
    sourceAvailable: 'Available in MAHA',
    sourceAvailableDetail: 'Verified local snapshot in use.',
    sourceIdentified: 'Source identified — not imported',
    sourceIdentifiedDetail:
      'Openly licensed source; local snapshot and feature mapping not added.',
    sourceLicenceReview: 'Licence review required',
    sourceLicenceReviewDetail:
      'Licence acceptance and a verified local snapshot are required.',
    sourceRejected: 'Not approved for MAHA',
    sourceRejectedDetail: 'This source is not approved for use in MAHA.',
    sourceUnavailable: 'Temporarily unavailable',
    sourceUnavailableDetail:
      'The registered local snapshot is missing or did not pass verification.',
    viewOfficialSource: 'View official source',
    sourcesUnavailable:
      'Source details are unavailable while the backend is offline.',
  },
  assessment: {
    eyebrow: 'Step 2 of 5',
    title: 'A short lifestyle check',
    intro:
      'These answers describe reported frequency or amount only. They are not a clinical assessment.',
    demographics: 'About you',
    lifestyle: 'Five lifestyle areas',
    age: 'Age',
    ageHint:
      "Why requested: used only to confirm this prototype's 40 to 60 audience.",
    sex: 'Sex category used by the dataset',
    sexHint:
      'Why requested: used only to select the matching female or male series in the mortality dataset.',
    female: 'Female',
    male: 'Male',
    tobacco: 'Tobacco use status',
    tobaccoHint:
      'Why requested: used only to decide whether a tobacco spending calculation can be offered while lifestyle evidence is mentor-gated.',
    tobaccoNever: 'Never used',
    tobaccoFormer: 'Former use',
    tobaccoCurrent: 'Current use',
    alcoholDays: 'Days with alcohol in a usual week',
    alcoholDaysHint:
      'Why requested: used only to decide whether an alcohol spending calculation can be offered. Enter 0 to 7.',
    physicalActivityDays: 'Days with physical activity in a usual week',
    physicalActivityDaysHint:
      'Why requested: collected for future evidence-linked guidance; it produces no flag while evidence is mentor-gated. Enter 0 to 7.',
    fruitVegetableServings: 'Fruit and vegetable servings on a usual day',
    fruitVegetableServingsHint:
      'Why requested: collected for future evidence-linked guidance; it produces no flag while evidence is mentor-gated. Enter 0 to 20; decimals are accepted.',
    sugaryDrinkDays: 'Days with sugary drinks in a usual week',
    sugaryDrinkDaysHint:
      'Why requested: used only to decide whether a sugary-drink spending calculation can be offered. Enter 0 to 7.',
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
    title: 'See the evidence clearly',
    population: 'Malaysian mortality context',
    lifestyle: 'Lifestyle observations',
    unavailable: 'Unavailable evidence features',
    emptyFlags:
      'Lifestyle flags remain disabled until the mentor accepts the candidate evidence and verified rules are registered.',
    noFlags:
      'No evidence-supported lifestyle flags were identified by the enabled rules.',
    maintenance:
      'Maintenance guidance: keep a simple weekly note of the habits you already follow and carry forward routines that feel sustainable. This does not add an evidence-supported health recommendation.',
    mortalityMethodLabel: 'Local method',
    mortalityMethod:
      'The backend reads the checksum-verified local CSV snapshot, filters to the selected dataset sex and the overall row, then displays the most recent crude rate supplied by the source. It does not calculate personal risk.',
    separation:
      'Population context and lifestyle observations are separate. Nothing here ranks your risks or estimates your personal probability.',
    choose: 'Choose my first action',
  },
  action: {
    eyebrow: 'Step 4 of 5',
    title: 'Choose one realistic next step',
    available: 'Evidence-supported actions',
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
    replacement: 'Healthier replacement cost each week',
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
