/** User-facing text for the Today, Deposits, deposit and boost screens. */
export const entriesCopy = {
  today: 'Today',
  deposits: 'Deposits',
  makeDeposit: "Make today's deposit",
  depositTitle: "Today's deposit",
  depositButton: 'Deposit',
  boostButton: 'I need a boost',
  close: 'Close',
  /** Today: greeting by part of the day (see getGreetingPeriod). */
  greeting: {
    morning: 'Good morning',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
  },
  /** Today: the card with the brain. */
  balance: {
    lastDays: (count: number, days: number) => `${count} of the last ${days} days`,
    caption: (total: number) => `Each light is a day you made a deposit · ${total} in total`,
  },
  /** Today: the green card, before and after today's deposit. */
  todayOpen: {
    title: "Today's deposit is open",
    body: 'One Effort, one Success, one Progress. Open until midnight.',
  },
  todayDone: {
    title: "Today's deposit is made",
    /** Shown after the title; decorative, so VoiceOver skips it. */
    mark: '✓',
    body: 'Three good things, saved. You can still edit it until midnight.',
    button: "Edit today's deposit",
  },
  /** Today: shown instead of the balance and deposit cards when storage can't be read. */
  summaryLoadFailed: {
    title: "Couldn't load your deposits",
    message: 'Something went wrong reading your deposits. Close the app and try again.',
  },
  /** Alert when ✕ is tapped with unsaved changes. */
  discardChanges: {
    title: 'Discard changes?',
    message: "What you've written won't be saved.",
    keepEditing: 'Keep editing',
    discard: 'Discard',
  },
  /** Alert when saving fails because midnight passed while the form was open. */
  dayEnded: {
    title: 'This day has ended',
    message: "It's past midnight, so this deposit can't be saved anymore. Today is a new day.",
    ok: 'OK',
  },
  /** Alert when saving fails for any other reason (e.g. the database can't be written). */
  saveFailed: {
    title: "Couldn't save your deposit",
    message: 'Something went wrong while saving. Please try again later.',
    ok: 'OK',
  },
  /** Shown in the deposit form instead of the cards when today's entry can't be read. */
  loadFailed: {
    title: "Couldn't open your deposit",
    message: 'Something went wrong reading your deposits. Close this and try again.',
  },
  /** The three cards of the deposit form. Placeholders are examples, shown greyed out. */
  esp: {
    effort: {
      letter: 'E',
      title: 'Effort',
      question: 'Where did you put in real effort?',
      placeholder: 'Went for a run even though I was tired',
    },
    success: {
      letter: 'S',
      title: 'Success',
      question: 'What went well today?',
      placeholder: 'My presentation landed well',
    },
    progress: {
      letter: 'P',
      title: 'Progress',
      question: 'Where did you move forward?',
      placeholder: 'Spoke up without rehearsing first',
    },
  },
  // Temporary: shown on screens not built yet. Remove once every screen is real.
  placeholder: 'Placeholder: built in a later ticket.',
} as const;
