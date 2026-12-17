import type { CoreHabitDef, DayRecord, DayStats, RewardItem, SankalpState } from '../types/habit';

export const CORE_HABITS: CoreHabitDef[] = [
  { id: 'wake', label: 'Wake Up Early', desc: 'Before 6:30 AM', pts: 1, icon: 'wb_sunny' },
  { id: 'fresh', label: 'Fresh Up', desc: 'Morning routine', pts: 1, icon: 'water_drop' },
  { id: 'gym', label: 'Gym / Workout', desc: '45m+ training', pts: 1, icon: 'fitness_center' },
  { id: 'sleep', label: 'Jaldi Sona', desc: 'Sleep by 11:00 PM', pts: 1, icon: 'bedtime' },
  { id: 'readNew', label: 'Reading Something New', desc: 'Article or new topic', pts: 1, icon: 'auto_stories' },
  { id: 'bookRead', label: 'Book Reading', desc: '20+ pages daily', pts: 1, icon: 'menu_book' },
];

export const INITIAL_WEEK_DATA: DayRecord[] = [
  {
    key: 'mon',
    short: 'Mon',
    chartLabel: 'Mon',
    full: 'Monday, Dec 11',
    wake: true,
    fresh: true,
    gym: true,
    sleep: false,
    readNew: true,
    bookRead: true,
    studyBlocks: 2,
    screenHours: 2,
    slip: false,
    customDone: [],
    mood: 'steady',
    studyNote: 'DSA Arrays & Binary Search + 20 practice problems',
    reflectionNote: 'Strong morning start; keep evening phone scrolling under control.',
    winNote: 'Finished two focused DSA blocks and hit the gym before sunset.',
    improveNote: 'Put the phone away by 10:30 PM to hit Jaldi Sona.',
    checkedIn: true,
  },
  {
    key: 'tue',
    short: 'Tue',
    chartLabel: 'Tue',
    full: 'Tuesday, Dec 12',
    wake: true,
    fresh: true,
    gym: false,
    sleep: true,
    readNew: true,
    bookRead: true,
    studyBlocks: 3,
    screenHours: 1,
    slip: false,
    customDone: [],
    mood: 'locked_in',
    studyNote: 'Physics Electrostatics + 35 PYQs',
    reflectionNote: '6 hours of deep study with only 1 hour of non-study screen time.',
    winNote: '6 hours of deep study with only 1 hour of non-study screen time.',
    improveNote: 'Schedule a quick mobility workout on rest days.',
    checkedIn: true,
  },
  {
    key: 'wed',
    short: 'Wed',
    chartLabel: 'Wed',
    full: 'Wednesday, Dec 13',
    wake: false,
    fresh: true,
    gym: true,
    sleep: true,
    readNew: true,
    bookRead: false,
    studyBlocks: 2,
    screenHours: 3,
    slip: false,
    customDone: [],
    mood: 'steady',
    studyNote: 'Calculus Integration + formula revision',
    reflectionNote: 'Good evening gym session and slept on time.',
    winNote: 'Good evening gym session and slept on time.',
    improveNote: 'Avoid snoozing the 6:15 AM alarm.',
    checkedIn: true,
  },
  {
    key: 'thu',
    short: 'Thu',
    chartLabel: 'Thu',
    full: 'Thursday, Dec 14',
    wake: true,
    fresh: true,
    gym: true,
    sleep: true,
    readNew: true,
    bookRead: true,
    studyBlocks: 3,
    screenHours: 2,
    slip: false,
    customDone: [],
    mood: 'locked_in',
    studyNote: 'Full mock test + error log review',
    reflectionNote: 'Full clean sweep — every core habit plus 6 hours of study.',
    winNote: 'Full clean sweep — every core habit plus 6 hours of study.',
    improveNote: 'Keep this exact morning sequence going.',
    checkedIn: true,
  },
  {
    key: 'fri',
    short: 'Fri',
    chartLabel: 'Fri',
    full: 'Friday, Dec 15',
    wake: false,
    fresh: true,
    gym: false,
    sleep: false,
    readNew: false,
    bookRead: false,
    studyBlocks: 1,
    screenHours: 5,
    slip: true,
    customDone: [],
    mood: 'distracted',
    studyNote: 'Quick revision notes before dinner',
    reflectionNote: 'Screen time spiked today; resetting tomorrow morning.',
    winNote: 'Still managed 2 hours of exam revision despite a slow start.',
    improveNote: 'Keep phone outside the bedroom after 10 PM.',
    checkedIn: true,
  },
  {
    key: 'sat',
    short: 'Sat',
    chartLabel: 'Sat',
    full: 'Saturday, Dec 16',
    wake: true,
    fresh: true,
    gym: true,
    sleep: false,
    readNew: true,
    bookRead: true,
    studyBlocks: 2,
    screenHours: 3,
    slip: false,
    customDone: [],
    mood: 'steady',
    studyNote: 'Graphs & Trees + 25 numericals',
    reflectionNote: 'Bounced back strongly after Friday with morning workout and reading.',
    winNote: 'Bounced back strongly after Friday with morning workout and reading.',
    improveNote: 'Trim evening reels under 30 minutes.',
    checkedIn: true,
  },
  {
    key: 'sun',
    short: 'Today',
    chartLabel: 'Thu',
    full: 'Thursday, Dec 17 — Today',
    wake: true,
    fresh: true,
    gym: true,
    sleep: false,
    readNew: true,
    bookRead: true,
    studyBlocks: 2,
    screenHours: 3,
    slip: false,
    customDone: [],
    mood: 'steady',
    studyNote: 'Organic Chemistry Ch. 4 + 30 PYQs',
    reflectionNote: 'Morning routine was solid; need to keep phone away after 9 PM.',
    winNote: '',
    improveNote: '',
    checkedIn: false,
  },
];

export const INITIAL_REWARDS: RewardItem[] = [
  {
    id: 'rew_chai',
    title: 'Cutting Chai & Samosa Treat',
    desc: 'Guilt-free evening canteen break after a clean study day.',
    pointsCost: 5,
    icon: 'local_cafe',
    category: 'Quick Treat',
  },
  {
    id: 'rew_coffee',
    title: 'Cold Brew / Study Cafe',
    desc: 'Upgrade one study session to your favorite neighborhood cafe.',
    pointsCost: 12,
    icon: 'coffee',
    category: 'Focus Boost',
  },
  {
    id: 'rew_book',
    title: 'New Paperback Book',
    desc: 'Pick any non-fiction or technical book from your reading list.',
    pointsCost: 22,
    icon: 'auto_stories',
    category: 'Growth',
  },
  {
    id: 'rew_movie',
    title: 'Weekend Movie Ticket',
    desc: 'Celebrate a strong weekly score with friends at the theatre.',
    pointsCost: 30,
    icon: 'movie',
    category: 'Weekend Reward',
  },
  {
    id: 'rew_gym',
    title: 'Fitness Gear / Protein Jar',
    desc: 'Reinvest disciplined points directly into your workout routine.',
    pointsCost: 45,
    icon: 'fitness_center',
    category: 'Milestone',
  },
];

export const INITIAL_STATE: SankalpState = {
  weekData: INITIAL_WEEK_DATA,
  customHabits: [],
  selectedDayIdx: 6,
  upiHandle: 'aarav.study@ybl',
  upiProvider: 'PhonePe',
  upiVerifyLabel: 'Verified: Aarav Sharma (PhonePe)',
  monthlyPct: 68,
  payoutHistory: [
    {
      id: 'pay_nov_2026',
      monthLabel: 'November 2026',
      pct: 84,
      upiHandle: 'aarav.study@ybl',
      amount: 1000,
      status: 'settled',
    },
    {
      id: 'pay_oct_2026',
      monthLabel: 'October 2026',
      pct: 64,
      upiHandle: 'aarav.study@ybl',
      amount: 500,
      status: 'settled',
    },
  ],
  rupeesPerPoint: 10,
  rewards: INITIAL_REWARDS,
  redemptions: [],
};

export function calcStudyPts(blocks: number): number {
  if (blocks <= 0) return 0;
  if (blocks === 1) return 1;
  if (blocks === 2) return 2;
  return 3;
}

export function calcScreenPenalty(hours: number): number {
  if (hours <= 2) return 0;
  if (hours <= 4) return 1;
  if (hours <= 6) return 2;
  return 3;
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function calcDayStats(day: DayRecord): DayStats {
  let earned = 0;
  for (const h of CORE_HABITS) {
    if (day[h.id]) earned += h.pts;
  }
  const studyPts = calcStudyPts(day.studyBlocks);
  earned += studyPts;
  earned += day.customDone.length;

  const screenPenalty = calcScreenPenalty(day.screenHours);
  const slipPenalty = day.slip ? 1 : 0;
  const penalty = screenPenalty + slipPenalty;

  return {
    earned: round1(earned),
    penalty: round1(penalty),
    net: round1(earned - penalty),
    studyPts,
    screenPenalty,
    slipPenalty,
  };
}

export function calcStreakDays(weekData: DayRecord[]): number {
  let greenCount = 0;
  for (const d of weekData) {
    if (calcDayStats(d).net >= 4) {
      greenCount += 1;
    }
  }
  return greenCount;
}

export function buildVerdictDetail(weekData: DayRecord[], totalNet: number): string {
  let worstDay: { label: string; screenPenalty: number; totalPenalty: number } | null = null;
  let totalStudyHours = 0;

  for (const d of weekData) {
    const st = calcDayStats(d);
    totalStudyHours += d.studyBlocks * 2;
    if (!worstDay || st.penalty > worstDay.totalPenalty) {
      worstDay = {
        label: d.full.split(',')[0],
        screenPenalty: st.screenPenalty,
        totalPenalty: st.penalty,
      };
    }
  }

  const nextTarget = Math.max(40, Math.ceil((totalNet + 5) / 5) * 5);

  if (worstDay && worstDay.screenPenalty >= 2) {
    return `Your study consistency (${totalStudyHours}h logged) is carrying your score. Watch ${worstDay.label}'s screen time spike (-${worstDay.screenPenalty} pts) to push past ${nextTarget} pts next week.`;
  }
  if (worstDay && worstDay.totalPenalty > 0) {
    return `You logged ${totalStudyHours}h of focused study this week. Cutting ${worstDay.label}'s -${worstDay.totalPenalty} pt deduction keeps you on pace for ${nextTarget}+ pts.`;
  }
  return `Clean execution with zero penalties and ${totalStudyHours}h of focused study. Keep stacking these daily blocks!`;
}
