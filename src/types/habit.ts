export type CoreHabitId =
  | 'wake'
  | 'fresh'
  | 'gym'
  | 'sleep'
  | 'readNew'
  | 'bookRead';

export type NavTab = 'dashboard' | 'checkin' | 'rewards';

export type UpiProvider = 'PhonePe' | 'Paytm' | 'Other UPI';

export interface CoreHabitDef {
  id: CoreHabitId;
  label: string;
  desc: string;
  pts: number;
  icon: string;
}

export interface CustomHabit {
  id: string;
  label: string;
  pts: number;
}

export interface DayRecord {
  dateKey: string; // YYYY-MM-DD (local calendar date)
  wake: boolean;
  fresh: boolean;
  gym: boolean;
  sleep: boolean;
  readNew: boolean;
  bookRead: boolean;
  personalHabitDone: boolean;
  personalHabitName: string; // Snapshot of the chosen +1 pt habit on this date
  studyBlocks: number; // 0..3 (each block = 2h = +1 pt)
  screenHours: number; // 0..12
  slip: boolean;
  customDone: string[];
  studyNote: string;
  reflectionNote: string;
  checkedIn: boolean;
  updatedAt?: string;
}

export interface DayStats {
  earned: number;
  penalty: number;
  net: number;
  studyPts: number;
  screenPenalty: number;
  slipPenalty: number;
  hasActivity: boolean;
}

export interface MonthlyPayoutRecord {
  id: string;
  monthKey: string; // YYYY-MM
  monthLabel: string;
  pct: number;
  upiHandle: string;
  amount: number;
  status: 'settled' | 'queued';
  claimedAt: string;
}

export interface SankalpState {
  recordsByDate: Record<string, DayRecord>;
  selectedDate: string; // YYYY-MM-DD
  personalHabitName: string; // Default name for the user's +1 pt personal choice habit
  customHabits: CustomHabit[];
  upiHandle: string;
  upiProvider: UpiProvider;
  upiVerified: boolean;
  payoutHistory: MonthlyPayoutRecord[];
}
