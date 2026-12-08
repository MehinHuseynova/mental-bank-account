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
  /** Today: the balance card with the brain. */
  balance: {
    label: 'Your balance',
    unit: (count: number) => (count === 1 ? 'deposit' : 'deposits'),
    caption: 'Each light is a deposit',
    /**
     * Replaces the caption in a new year until its first deposit, so the empty brain
     * doesn't feel like a loss.
     */
    newYear: (count: number, year: number) =>
      count === 1
        ? `New year, fresh brain. Your deposit from ${year} is still in your balance.`
        : `New year, fresh brain. All ${count} deposits from ${year} are still in your balance.`,
  },
  /** Today: the green card while today's deposit is still open. */
  todayOpen: {
    title: "Today's deposit is open",
    body: 'One Effort, one Success, one Progress. Open until midnight.',
  },
  /** Today: the card once today's deposit is made (Today · after deposit.png). */
  todayDone: {
    title: "Today's deposit",
    /** e.g. "Deposited 9:41 PM" (12h/24h follows the phone). */
    deposited: (time: string) => `Deposited ${time}`,
    editUntil: 'You can edit until midnight',
    edit: 'Edit',
    /** VoiceOver label of the Edit pill, since "Edit" alone doesn't say what. */
    editLabel: "Edit today's deposit",
  },
  /** Today and Deposits: shown instead of numbers and lists when storage can't be read. */
  depositsLoadFailed: {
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
  /** "I need a boost" (I need a boost.png). */
  boost: {
    title: "Look at what you've built.",
    /** N = the number of deposits (days), like the balance. */
    subtitle: (count: number) => `Real things you did. ${count} so far.`,
    /** Above each card's text, e.g. "Progress · Nov 10". */
    cardMeta: (field: string, date: string) => `${field} · ${date}`,
    again: 'Boost me again',
  },
  /** Shown after the first save of the day (Deposit made.png). */
  depositMade: {
    badge: '+1 deposit',
    title: 'Deposit made.',
    saved: 'Three good things, saved for good.',
    /** "Your balance is now **43 deposits**." The middle part is bold. */
    balanceBefore: 'Your balance is now ',
    balanceValue: (count: number) => `${count} ${count === 1 ? 'deposit' : 'deposits'}`,
    balanceAfter: '.',
    // TODO(reminder ticket): show the real next reminder time instead of the placeholder,
    // e.g. "Next reminder tomorrow, 9:30 PM" (following the phone's 12h/24h setting).
    nextReminderLabel: 'Next reminder: ',
    nextReminderValue: 'placeholder',
    reminderOff: 'Reminder is off',
    done: 'Done',
    seeAll: 'See all deposits',
  },
  /** The Deposits tab (All deposits.png). */
  depositsScreen: {
    boost: 'Boost',
    /** Under the title: the balance, e.g. "43 in your account". */
    inAccount: (count: number) => `${count} in your account`,
    /** Under the month name: "4 deposits so far" (current month) or "28 deposits". */
    monthCount: (count: number, isCurrentMonth: boolean) =>
      `${count} ${count === 1 ? 'deposit' : 'deposits'}${isCurrentMonth ? ' so far' : ''}`,
    /** Shown instead of the list when the chosen month has no deposits. */
    emptyMonth: (monthName: string) => `Nothing deposited in ${monthName}.`,
    /** VoiceOver labels of the month arrows. */
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    /** Monday first (§7). */
    weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    legendDeposited: 'Deposited',
    legendMissed: 'Nothing deposited',
    /** VoiceOver label of a calendar day, e.g. "November 4, nothing deposited". */
    dayStates: {
      deposited: 'deposited',
      missed: 'nothing deposited',
      open: 'today, not deposited yet',
      future: 'not yet',
      beforeStart: 'before your first deposit',
    },
    todayPrefix: 'Today',
    locked: 'Locked',
    empty: 'Your deposits will show up here.',
  },
} as const;
