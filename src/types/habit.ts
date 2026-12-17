export type CoreHabitId =
  | 'wake'
  | 'fresh'
  | 'gym'
  | 'sleep'
  | 'readNew'
  | 'bookRead';

export type NavTab = 'dashboard' | 'checkin' | 'rewards';

export type EnergyMood = 'locked_in' | 'steady' | 'distracted' | 'tired';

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
  key: string;
  short: string;
  chartLabel: string;
  full: string;
  wake: boolean;
  fresh: boolean;
  gym: boolean;
  sleep: boolean;
  readNew: boolean;
  bookRead: boolean;
  studyBlocks: number;
  screenHours: number;
  slip: boolean;
  customDone: string[];
  mood: EnergyMood;
  studyNote: string;
  reflectionNote: string;
  winNote: string;
  improveNote: string;
  checkedIn: boolean;
}

export interface DayStats {
  earned: number;
  penalty: number;
  net: number;
  studyPts: number;
  screenPenalty: number;
  slipPenalty: number;
}

export interface RewardItem {
  id: string;
  title: string;
  desc: string;
  pointsCost: number;
  icon: string;
  category: string;
}

export interface RedemptionRecord {
  id: string;
  rewardId: string;
  title: string;
  pointsSpent: number;
  rupeeValue: number;
  upiHandle: string;
  redeemedAt: string;
}

export type UpiProvider = 'PhonePe' | 'Paytm' | 'Other UPI';

export interface MonthlyPayoutRecord {
  id: string;
  monthLabel: string;
  pct: number;
  upiHandle: string;
  amount: number;
  status: 'settled' | 'queued';
}

export interface SankalpState {
  weekData: DayRecord[];
  customHabits: CustomHabit[];
  selectedDayIdx: number;
  upiHandle: string;
  upiProvider: UpiProvider;
  upiVerifyLabel: string;
  monthlyPct: number;
  payoutHistory: MonthlyPayoutRecord[];
  rupeesPerPoint: number;
  rewards: RewardItem[];
  redemptions: RedemptionRecord[];
}
