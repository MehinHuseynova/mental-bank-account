import {
  addMonths,
  formatMonthDay,
  formatMonthYear,
  isAfterDay,
  isBeforeDay,
  isDayInMonth,
  isMonthBefore,
  isSameDay,
  formatLongDate,
  formatMonthName,
  formatShortDate,
  formatTime,
  getGreetingPeriod,
  getTimeParts,
  monthWeeks,
  parseDateKey,
  parseTimeKey,
  stepHour,
  stepMinute,
  toDateKey,
  toggleMeridiem,
  toTimeOfDay,
  todayKey,
  msUntilNextMidnight,
  reminderMoments,
  isTomorrow,
  toTimeKey,
  type TimeOfDay,
} from '@/lib/dates';

const t = (hour: number, minute = 0): TimeOfDay => ({ hour, minute });

describe('stepHour', () => {
  describe('24h clock', () => {
    test.each([
      [t(21), 1, t(22)],
      [t(23), 1, t(0)],
      [t(0), -1, t(23)],
    ])('%o + %i → %o', (time, delta, expected) => {
      expect(stepHour(time, delta, true)).toEqual(expected);
    });
  });

  describe('12h clock: cycles 1–12 and keeps AM/PM', () => {
    test.each([
      ['9 PM + 1 → 10 PM', t(21), 1, t(22)],
      ['11 PM + 1 → 12 PM (noon)', t(23), 1, t(12)],
      ['12 PM + 1 → 1 PM', t(12), 1, t(13)],
      ['1 PM − 1 → 12 PM', t(13), -1, t(12)],
      ['11 AM + 1 → 12 AM (midnight)', t(11), 1, t(0)],
      ['12 AM − 1 → 11 AM', t(0), -1, t(11)],
    ])('%s', (_, time, delta, expected) => {
      expect(stepHour(time, delta, false)).toEqual(expected);
    });
  });

  test('keeps the minute', () => {
    expect(stepHour(t(21, 35), 1, true)).toEqual(t(22, 35));
  });
});

describe('stepMinute', () => {
  test.each([
    ['moves in 5-minute steps', t(21, 30), 1, t(21, 35)],
    ['moves down', t(21, 30), -1, t(21, 25)],
    ['wraps 55 → 00 without changing the hour', t(21, 55), 1, t(21, 0)],
    ['wraps 00 → 55 without changing the hour', t(21, 0), -1, t(21, 55)],
    ['snaps an off-step value up', t(21, 32), 1, t(21, 35)],
    ['snaps an off-step value down', t(21, 32), -1, t(21, 30)],
    ['snaps 58 up and wraps', t(21, 58), 1, t(21, 0)],
  ])('%s', (_, time, delta, expected) => {
    expect(stepMinute(time, delta)).toEqual(expected);
  });
});

describe('toggleMeridiem', () => {
  test.each([
    [t(21, 30), t(9, 30)],
    [t(9, 30), t(21, 30)],
    [t(0), t(12)],
    [t(12), t(0)],
  ])('%o ↔ %o', (time, expected) => {
    expect(toggleMeridiem(time)).toEqual(expected);
  });
});

describe('getTimeParts', () => {
  test('12h', () => {
    expect(getTimeParts(t(21, 30), false)).toEqual({ hour: '9', minute: '30', meridiem: 'PM' });
  });

  test('24h pads the hour and has no meridiem', () => {
    expect(getTimeParts(t(7, 5), true)).toEqual({ hour: '07', minute: '05', meridiem: null });
  });
});

describe('formatTime', () => {
  test.each([
    [t(21, 30), '9:30 PM', '21:30'],
    [t(0, 0), '12:00 AM', '00:00'],
    [t(12, 0), '12:00 PM', '12:00'],
    [t(9, 5), '9:05 AM', '09:05'],
  ])('%o → "%s" / "%s"', (time, twelveHour, twentyFourHour) => {
    expect(formatTime(time, false)).toBe(twelveHour);
    expect(formatTime(time, true)).toBe(twentyFourHour);
  });
});

describe('toTimeOfDay', () => {
  test('takes the local hour and minute', () => {
    expect(toTimeOfDay(new Date(2026, 11, 5, 21, 41, 30))).toEqual({ hour: 21, minute: 41 });
  });
});

describe('toTimeKey', () => {
  test.each([
    [t(21, 30), '21:30'],
    [t(0, 0), '00:00'],
    [t(9, 5), '09:05'],
  ])('%o → "%s"', (time, key) => {
    expect(toTimeKey(time)).toBe(key);
  });
});

describe('parseTimeKey', () => {
  test.each([
    ['21:30', t(21, 30)],
    ['00:00', t(0, 0)],
    ['09:05', t(9, 5)],
  ])('"%s" → %o', (key, time) => {
    expect(parseTimeKey(key)).toEqual(time);
  });

  test.each(['', '9:30', '24:00', '12:60', '21:30:00', 'abc'])('"%s" → null', (key) => {
    expect(parseTimeKey(key)).toBeNull();
  });

  test('round-trips with toTimeKey', () => {
    expect(parseTimeKey(toTimeKey(t(23, 55)))).toEqual(t(23, 55));
  });
});

describe('toDateKey', () => {
  // new Date(year, monthIndex, day, hour, minute) is a local time; monthIndex 10 = November.
  test.each([
    [new Date(2026, 10, 25, 21, 30), '2026-11-25'],
    [new Date(2026, 0, 5, 12, 0), '2026-01-05'],
    [new Date(2026, 11, 31, 23, 59), '2026-12-31'],
  ])('%s → "%s"', (date, key) => {
    expect(toDateKey(date)).toBe(key);
  });

  test('just after midnight is already the new local day', () => {
    // toISOString() would say "2026-11-25" here in Germany (UTC is an hour behind).
    expect(toDateKey(new Date(2026, 10, 26, 0, 30))).toBe('2026-11-26');
  });

  test('just before midnight is still the same local day', () => {
    expect(toDateKey(new Date(2026, 10, 25, 23, 59))).toBe('2026-11-25');
  });
});

describe('todayKey', () => {
  test('is the date key of the given moment', () => {
    expect(todayKey(new Date(2026, 10, 25, 8, 0))).toBe('2026-11-25');
  });
});

describe('formatLongDate', () => {
  test('weekday, month and day', () => {
    expect(formatLongDate(new Date(2026, 10, 13, 20, 0))).toBe('Friday, November 13');
  });
});

describe('getGreetingPeriod', () => {
  const at = (hour: number, minute = 0) => new Date(2026, 10, 30, hour, minute);

  test.each([
    [5, 0, 'morning'],
    [11, 59, 'morning'],
    [12, 0, 'afternoon'],
    [17, 59, 'afternoon'],
    [18, 0, 'evening'],
    [23, 59, 'evening'],
    [0, 30, 'evening'],
    [4, 59, 'evening'],
  ])('%i:%i is %s', (hour, minute, period) => {
    expect(getGreetingPeriod(at(hour, minute))).toBe(period);
  });
});

describe('parseDateKey', () => {
  test('is that local day at midnight', () => {
    expect(parseDateKey('2026-11-13')).toEqual(new Date(2026, 10, 13));
  });

  test('round-trips with toDateKey', () => {
    expect(toDateKey(parseDateKey('2028-02-29'))).toBe('2028-02-29');
  });
});

describe('monthWeeks', () => {
  const days = (weeks: ReturnType<typeof monthWeeks>) =>
    weeks.map((week) => week.map((slot) => slot?.day ?? null));

  test('November 2026 starts on a Sunday: six blanks, then the 1st', () => {
    const weeks = monthWeeks(new Date(2026, 10, 13));
    expect(days(weeks)[0]).toEqual([null, null, null, null, null, null, 1]);
    expect(days(weeks)[1]).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(weeks[1][0]).toEqual({ key: '2026-11-02', day: 2 });
  });

  test('pads the last week and covers every day once', () => {
    const weeks = monthWeeks(new Date(2026, 10, 1));
    expect(weeks).toHaveLength(6);
    expect(days(weeks)[5]).toEqual([30, null, null, null, null, null, null]);
    expect(weeks.flat().filter(Boolean)).toHaveLength(30);
  });

  test('a month starting on Monday has no leading blanks', () => {
    // June 2026 starts on a Monday.
    expect(days(monthWeeks(new Date(2026, 5, 20)))[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  test('February in a leap year has 29 days', () => {
    expect(
      monthWeeks(new Date(2028, 1, 10))
        .flat()
        .filter(Boolean),
    ).toHaveLength(29);
  });
});

describe('formatMonthName / formatShortDate', () => {
  test('"November" and "Fri, Nov 13"', () => {
    const date = new Date(2026, 10, 13, 20, 0);
    expect(formatMonthName(date)).toBe('November');
    expect(formatShortDate(date)).toBe('Fri, Nov 13');
  });
});

describe('day comparisons', () => {
  test('isSameDay', () => {
    expect(isSameDay('2026-11-13', '2026-11-13')).toBe(true);
    expect(isSameDay('2026-11-13', '2026-11-14')).toBe(false);
  });

  test('isBeforeDay and isAfterDay work across months and years', () => {
    expect(isBeforeDay('2026-11-30', '2026-12-01')).toBe(true);
    expect(isAfterDay('2027-01-01', '2026-12-31')).toBe(true);
    expect(isBeforeDay('2026-11-13', '2026-11-13')).toBe(false);
    expect(isAfterDay('2026-11-13', '2026-11-13')).toBe(false);
  });
});

describe('month navigation helpers', () => {
  test('addMonths wraps the year in both directions', () => {
    expect(addMonths(new Date(2026, 11, 6), 1)).toEqual(new Date(2027, 0, 1));
    expect(addMonths(new Date(2027, 0, 15), -1)).toEqual(new Date(2026, 11, 1));
  });

  test('addMonths from the 31st does not skip February', () => {
    expect(addMonths(new Date(2027, 0, 31), 1)).toEqual(new Date(2027, 1, 1));
  });

  test('isMonthBefore ignores the day and compares across years', () => {
    expect(isMonthBefore(new Date(2026, 10, 30), new Date(2026, 11, 1))).toBe(true);
    expect(isMonthBefore(new Date(2026, 11, 31), new Date(2026, 11, 1))).toBe(false);
    expect(isMonthBefore(new Date(2026, 11, 1), new Date(2027, 0, 1))).toBe(true);
  });

  test('isDayInMonth', () => {
    expect(isDayInMonth('2026-12-31', new Date(2026, 11, 1))).toBe(true);
    expect(isDayInMonth('2027-12-01', new Date(2026, 11, 1))).toBe(false);
    expect(isDayInMonth('2026-11-30', new Date(2026, 11, 1))).toBe(false);
  });

  test('formatMonthYear', () => {
    expect(formatMonthYear(new Date(2026, 11, 6))).toBe('December 2026');
  });

  test.each([
    [2027, 1, 28], // February, common year
    [2028, 1, 29], // February, leap year
    [2026, 3, 30], // April
    [2026, 11, 31], // December
  ])('monthWeeks(%i, month %i) has %i days', (year, month, days) => {
    const count = monthWeeks(new Date(year, month, 1))
      .flat()
      .filter((day) => day !== null).length;
    expect(count).toBe(days);
  });

  test('monthWeeks puts the 1st under the right weekday (Feb 2027 starts on a Monday)', () => {
    expect(monthWeeks(new Date(2027, 1, 1))[0][0]?.day).toBe(1);
  });
});

describe('formatMonthDay', () => {
  test('short month and day', () => {
    expect(formatMonthDay(new Date(2026, 10, 10))).toBe('Nov 10');
  });
});

describe('msUntilNextMidnight', () => {
  /** now + result must land exactly on the next local midnight. */
  const landsOnNextMidnight = (now: Date) => {
    const at = new Date(now.getTime() + msUntilNextMidnight(now));
    expect([at.getHours(), at.getMinutes(), at.getSeconds(), at.getMilliseconds()]).toEqual([
      0, 0, 0, 0,
    ]);
    expect(toDateKey(at)).toBe(
      toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)),
    );
  };

  test('in the evening: 2.5 hours until midnight', () => {
    expect(msUntilNextMidnight(new Date(2026, 11, 9, 21, 30))).toBe(2.5 * 60 * 60 * 1000);
  });

  test('right after midnight: almost a whole day', () => {
    landsOnNextMidnight(new Date(2026, 11, 9, 0, 0, 1));
  });

  test.each([
    [new Date(2026, 11, 31, 23, 59)], // year end
    [new Date(2026, 1, 28, 12, 0)], // end of February
    [new Date(2026, 2, 28, 22, 0)], // night before the spring clock change in Europe
    [new Date(2026, 9, 24, 22, 0)], // night before the autumn clock change in Europe
  ])('lands on the next midnight from %s', (now) => {
    landsOnNextMidnight(now);
  });
});

describe('reminderMoments', () => {
  const at2130 = { hour: 21, minute: 30 };
  const keys = (dates: Date[]) =>
    dates.map((d) => `${toDateKey(d)} ${d.getHours()}:${d.getMinutes()}`);

  test('before the time: today first, one per day', () => {
    expect(keys(reminderMoments(new Date(2026, 11, 9, 18, 0), at2130, 3, false))).toEqual([
      '2026-12-09 21:30',
      '2026-12-10 21:30',
      '2026-12-11 21:30',
    ]);
  });

  test("after the time: today's moment is past, so it starts tomorrow", () => {
    expect(keys(reminderMoments(new Date(2026, 11, 9, 22, 0), at2130, 3, false))).toEqual([
      '2026-12-10 21:30',
      '2026-12-11 21:30',
    ]);
  });

  test("today's deposit made: no reminder today", () => {
    expect(keys(reminderMoments(new Date(2026, 11, 9, 18, 0), at2130, 2, true))).toEqual([
      '2026-12-10 21:30',
    ]);
  });

  test('runs across the year end', () => {
    expect(keys(reminderMoments(new Date(2026, 11, 31, 22, 0), at2130, 2, false))).toEqual([
      '2027-01-01 21:30',
    ]);
  });

  test('60 days: one moment per day, all at the chosen local time', () => {
    const moments = reminderMoments(new Date(2026, 2, 1, 8, 0), at2130, 60, false);
    expect(moments).toHaveLength(60);
    expect(new Set(moments.map(toDateKey)).size).toBe(60);
    // Across the spring clock change in Europe the local time stays 21:30.
    expect(moments.every((d) => d.getHours() === 21 && d.getMinutes() === 30)).toBe(true);
  });
});

describe('isTomorrow', () => {
  test('the next local day, also across a month end', () => {
    expect(isTomorrow(new Date(2026, 11, 10, 21, 30), new Date(2026, 11, 9, 22, 0))).toBe(true);
    expect(isTomorrow(new Date(2027, 0, 1, 21, 30), new Date(2026, 11, 31, 22, 0))).toBe(true);
    expect(isTomorrow(new Date(2026, 11, 9, 23, 0), new Date(2026, 11, 9, 22, 0))).toBe(false);
    expect(isTomorrow(new Date(2026, 11, 11, 21, 30), new Date(2026, 11, 9, 22, 0))).toBe(false);
  });
});
