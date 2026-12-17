import type { CoreHabitDef, DayRecord, DayStats, SankalpState } from '../types/habit';

export const CORE_HABITS: CoreHabitDef[] = [
  { id: 'wake', label: 'Wake Up Early', desc: 'Before 6:30 AM', pts: 1, icon: 'wb_sunny' },
  { id: 'fresh', label: 'Fresh Up', desc: 'Morning routine', pts: 1, icon: 'water_drop' },
  { id: 'gym', label: 'Gym / Workout', desc: '45m+ training', pts: 1, icon: 'fitness_center' },
  { id: 'sleep', label: 'Jaldi Sona', desc: 'Sleep by 11:00 PM', pts: 1, icon: 'bedtime' },
  { id: 'readNew', label: 'Reading Something New', desc: 'Article or new topic', pts: 1, icon: 'auto_stories' },
  { id: 'bookRead', label: 'Book Reading', desc: '20+ pages daily', pts: 1, icon: 'menu_book' },
];

export const DEFAULT_PERSONAL_HABIT_PLACEHOLDER = 'e.g. Meditation 15m, Revise Notes, Coding';

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}

/**
 * Returns the real Monday..Sunday 7-day calendar week containing anchorDateKey.
 */
export function getWeekDateKeys(anchorDateKey: string): string[] {
  const d = parseDateKey(anchorDateKey);
  const jsDay = d.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() + diffToMonday);

  const keys: string[] = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    keys.push(toDateKey(cur));
  }
  return keys;
}

export function getWeekdayShort(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString('en-IN', { weekday: 'short' });
}

export function getDayNumber(dateKey: string): string {
  return String(parseDateKey(dateKey).getDate());
}

export function formatFullDate(dateKey: string, todayKey: string): string {
  const d = parseDateKey(dateKey);
  const formatted = d.toLocaleDateString('en-IN', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  if (dateKey === todayKey) return `${formatted} — Today`;
  if (dateKey === addDays(todayKey, -1)) return `${formatted} — Yesterday`;
  return formatted;
}

export function formatShortDate(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatWeekRange(weekKeys: string[]): string {
  if (weekKeys.length === 0) return '';
  const start = parseDateKey(weekKeys[0]);
  const end = parseDateKey(weekKeys[weekKeys.length - 1]);
  const startStr = start.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  const endStr = end.toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return `${startStr} – ${endStr}`;
}

export function isFutureDate(dateKey: string, todayKey: string): boolean {
  return dateKey > todayKey;
}

export function createEmptyDayRecord(dateKey: string, defaultPersonalHabitName = ''): DayRecord {
  return {
    dateKey,
    wake: false,
    fresh: false,
    gym: false,
    sleep: false,
    readNew: false,
    bookRead: false,
    personalHabitDone: false,
    personalHabitName: defaultPersonalHabitName,
    studyBlocks: 0,
    screenHours: 0,
    slip: false,
    customDone: [],
    studyNote: '',
    reflectionNote: '',
    checkedIn: false,
  };
}

export function createInitialState(): SankalpState {
  return {
    recordsByDate: {},
    selectedDate: getTodayKey(),
    personalHabitName: '',
    customHabits: [],
    upiHandle: '',
    upiProvider: 'PhonePe',
    upiVerified: false,
    payoutHistory: [],
  };
}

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
  if (day.personalHabitDone) {
    earned += 1;
  }
  const studyPts = calcStudyPts(day.studyBlocks);
  earned += studyPts;
  earned += day.customDone.length;

  const screenPenalty = calcScreenPenalty(day.screenHours);
  const slipPenalty = day.slip ? 1 : 0;
  const penalty = screenPenalty + slipPenalty;

  const hasActivity =
    earned > 0 ||
    penalty > 0 ||
    day.screenHours > 0 ||
    day.checkedIn ||
    day.studyNote.trim().length > 0 ||
    day.reflectionNote.trim().length > 0;

  return {
    earned: round1(earned),
    penalty: round1(penalty),
    net: round1(earned - penalty),
    studyPts,
    screenPenalty,
    slipPenalty,
    hasActivity,
  };
}

/**
 * Counts consecutive green days (net >= 4) ending at today, or at yesterday if today isn't green yet.
 */
export function calcCurrentStreak(
  recordsByDate: Record<string, DayRecord>,
  todayKey: string
): number {
  let cursor = todayKey;
  const todayRec = recordsByDate[todayKey];
  const todayGreen = todayRec ? calcDayStats(todayRec).net >= 4 : false;

  if (!todayGreen) {
    cursor = addDays(todayKey, -1);
  }

  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const rec = recordsByDate[cursor];
    if (!rec || calcDayStats(rec).net < 4) {
      break;
    }
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export interface MonthConsistencySummary {
  monthKey: string;
  monthLabel: string;
  monthName: string;
  daysInMonth: number;
  maxMonthPts: number;
  earnedMonthPts: number;
  pct: number;
  loggedDaysCount: number;
}

export function calcMonthConsistency(
  recordsByDate: Record<string, DayRecord>,
  anchorDateKey: string
): MonthConsistencySummary {
  const anchor = parseDateKey(anchorDateKey);
  const year = anchor.getFullYear();
  const monthIdx = anchor.getMonth();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const monthKey = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
  const monthLabel = anchor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const monthName = anchor.toLocaleDateString('en-IN', { month: 'long' });

  let totalNet = 0;
  let loggedDaysCount = 0;

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const key = `${monthKey}-${String(dayNum).padStart(2, '0')}`;
    const rec = recordsByDate[key];
    if (rec) {
      const st = calcDayStats(rec);
      if (st.hasActivity) {
        loggedDaysCount += 1;
        totalNet += Math.max(0, st.net);
      }
    }
  }

  const maxMonthPts = daysInMonth * 10;
  const earnedMonthPts = round1(totalNet);
  const pct = maxMonthPts > 0 ? Math.min(100, Math.round((earnedMonthPts / maxMonthPts) * 100)) : 0;

  return {
    monthKey,
    monthLabel,
    monthName,
    daysInMonth,
    maxMonthPts,
    earnedMonthPts,
    pct,
    loggedDaysCount,
  };
}

export function buildVerdictDetail(weekDays: DayRecord[], totalNet: number): string {
  const activeDays = weekDays.filter((d) => calcDayStats(d).hasActivity);
  if (activeDays.length === 0) {
    return 'Start logging today — tap your habits, name your personal +1 pt habit, and add your study blocks to build momentum.';
  }

  let worstDay: { label: string; screenPenalty: number; totalPenalty: number } | null = null;
  let totalStudyHours = 0;

  for (const d of weekDays) {
    const st = calcDayStats(d);
    totalStudyHours += d.studyBlocks * 2;
    if (st.penalty > 0 && (!worstDay || st.penalty > worstDay.totalPenalty)) {
      worstDay = {
        label: getWeekdayShort(d.dateKey),
        screenPenalty: st.screenPenalty,
        totalPenalty: st.penalty,
      };
    }
  }

  const nextTarget = Math.max(25, Math.ceil((totalNet + 5) / 5) * 5);

  if (worstDay && worstDay.screenPenalty >= 2) {
    return `You logged ${totalStudyHours}h of focused study across ${activeDays.length} day${activeDays.length === 1 ? '' : 's'}. Watch ${worstDay.label}'s screen time spike (-${worstDay.screenPenalty} pts) to push past ${nextTarget} pts.`;
  }
  if (worstDay && worstDay.totalPenalty > 0) {
    return `You logged ${totalStudyHours}h of focused study across ${activeDays.length} day${activeDays.length === 1 ? '' : 's'}. Cutting ${worstDay.label}'s -${worstDay.totalPenalty} pt deduction keeps you on pace for ${nextTarget}+ pts.`;
  }
  return `Clean execution across ${activeDays.length} logged day${activeDays.length === 1 ? '' : 's'} with zero penalties and ${totalStudyHours}h of deep study!`;
}
