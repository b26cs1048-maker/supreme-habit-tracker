import { useEffect, useState } from 'react';
import { INITIAL_STATE } from '../data/initialData';
import type {
  CoreHabitId,
  DayRecord,
  EnergyMood,
  MonthlyPayoutRecord,
  RedemptionRecord,
  RewardItem,
  SankalpState,
  UpiProvider,
} from '../types/habit';

const STORAGE_KEY = 'sankalp_habit_tracker_v1';

function loadInitialState(): SankalpState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<SankalpState>;
    if (!Array.isArray(parsed.weekData) || parsed.weekData.length !== 7) {
      return INITIAL_STATE;
    }
    return {
      weekData: parsed.weekData.map((d, i) => ({
        ...INITIAL_STATE.weekData[i],
        ...d,
        studyNote:
          typeof d.studyNote === 'string'
            ? d.studyNote
            : INITIAL_STATE.weekData[i].studyNote,
        reflectionNote:
          typeof d.reflectionNote === 'string'
            ? d.reflectionNote
            : INITIAL_STATE.weekData[i].reflectionNote,
      })),
      customHabits: Array.isArray(parsed.customHabits) ? parsed.customHabits : [],
      selectedDayIdx:
        typeof parsed.selectedDayIdx === 'number' &&
        parsed.selectedDayIdx >= 0 &&
        parsed.selectedDayIdx < parsed.weekData.length
          ? parsed.selectedDayIdx
          : 6,
      upiHandle:
        typeof parsed.upiHandle === 'string' && parsed.upiHandle !== 'student.savings@upi'
          ? parsed.upiHandle
          : INITIAL_STATE.upiHandle,
      upiProvider:
        parsed.upiProvider === 'PhonePe' ||
        parsed.upiProvider === 'Paytm' ||
        parsed.upiProvider === 'Other UPI'
          ? parsed.upiProvider
          : INITIAL_STATE.upiProvider,
      upiVerifyLabel:
        typeof parsed.upiVerifyLabel === 'string'
          ? parsed.upiVerifyLabel
          : INITIAL_STATE.upiVerifyLabel,
      monthlyPct:
        typeof parsed.monthlyPct === 'number' &&
        parsed.monthlyPct >= 0 &&
        parsed.monthlyPct <= 100
          ? parsed.monthlyPct
          : INITIAL_STATE.monthlyPct,
      payoutHistory:
        Array.isArray(parsed.payoutHistory) && parsed.payoutHistory.length > 0
          ? parsed.payoutHistory
          : INITIAL_STATE.payoutHistory,
      rupeesPerPoint:
        typeof parsed.rupeesPerPoint === 'number' && parsed.rupeesPerPoint > 0
          ? parsed.rupeesPerPoint
          : INITIAL_STATE.rupeesPerPoint,
      rewards:
        Array.isArray(parsed.rewards) && parsed.rewards.length > 0
          ? parsed.rewards
          : INITIAL_STATE.rewards,
      redemptions: Array.isArray(parsed.redemptions) ? parsed.redemptions : INITIAL_STATE.redemptions,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function useSankalpStore() {
  const [state, setState] = useState<SankalpState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const setSelectedDayIdx = (idx: number) => {
    setState((prev) => ({ ...prev, selectedDayIdx: idx }));
  };

  const updateDay = (idx: number, updater: (day: DayRecord) => DayRecord) => {
    setState((prev) => ({
      ...prev,
      weekData: prev.weekData.map((d, i) => (i === idx ? updater(d) : d)),
    }));
  };

  const toggleCoreHabit = (habitId: CoreHabitId, dayIdx = state.selectedDayIdx) => {
    updateDay(dayIdx, (d) => ({ ...d, [habitId]: !d[habitId] }));
  };

  const setStudyBlocks = (blocks: number, dayIdx = state.selectedDayIdx) => {
    const clamped = Math.max(0, Math.min(3, Math.round(blocks)));
    updateDay(dayIdx, (d) => ({ ...d, studyBlocks: clamped }));
  };

  const setScreenHours = (hours: number, dayIdx = state.selectedDayIdx) => {
    const clamped = Math.max(0, Math.min(12, Math.round(hours)));
    updateDay(dayIdx, (d) => ({ ...d, screenHours: clamped }));
  };

  const toggleSelfControlSlip = (dayIdx = state.selectedDayIdx) => {
    updateDay(dayIdx, (d) => ({ ...d, slip: !d.slip }));
  };

  const addCustomHabit = (label: string, dayIdx = state.selectedDayIdx) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const id = `custom_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      customHabits: [...prev.customHabits, { id, label: trimmed, pts: 1 }],
      weekData: prev.weekData.map((d, i) =>
        i === dayIdx ? { ...d, customDone: [...d.customDone, id] } : d
      ),
    }));
  };

  const toggleCustomHabit = (habitId: string, dayIdx = state.selectedDayIdx) => {
    updateDay(dayIdx, (d) => {
      const exists = d.customDone.includes(habitId);
      return {
        ...d,
        customDone: exists
          ? d.customDone.filter((id) => id !== habitId)
          : [...d.customDone, habitId],
      };
    });
  };

  const removeCustomHabit = (habitId: string) => {
    setState((prev) => ({
      ...prev,
      customHabits: prev.customHabits.filter((h) => h.id !== habitId),
      weekData: prev.weekData.map((d) => ({
        ...d,
        customDone: d.customDone.filter((id) => id !== habitId),
      })),
    }));
  };

  const resetDay = (dayIdx = state.selectedDayIdx) => {
    updateDay(dayIdx, (d) => ({
      ...d,
      wake: false,
      fresh: false,
      gym: false,
      sleep: false,
      readNew: false,
      bookRead: false,
      studyBlocks: 0,
      screenHours: 0,
      slip: false,
      customDone: [],
      checkedIn: false,
    }));
  };

  const saveDayCheckin = (
    payload: { studyNote: string; reflectionNote: string; mood?: EnergyMood },
    dayIdx = state.selectedDayIdx
  ) => {
    updateDay(dayIdx, (d) => ({
      ...d,
      mood: payload.mood ?? d.mood,
      studyNote: payload.studyNote,
      reflectionNote: payload.reflectionNote,
      checkedIn: true,
    }));
  };

  const setDayNotes = (
    payload: { studyNote?: string; reflectionNote?: string },
    dayIdx = state.selectedDayIdx
  ) => {
    updateDay(dayIdx, (d) => ({
      ...d,
      studyNote: payload.studyNote !== undefined ? payload.studyNote : d.studyNote,
      reflectionNote:
        payload.reflectionNote !== undefined ? payload.reflectionNote : d.reflectionNote,
    }));
  };

  const markDayLogged = (dayIdx = state.selectedDayIdx) => {
    updateDay(dayIdx, (d) => ({ ...d, checkedIn: true }));
  };

  const updateRewardSettings = (upiHandle: string, rupeesPerPoint: number) => {
    setState((prev) => ({
      ...prev,
      upiHandle: upiHandle.trim() || prev.upiHandle,
      rupeesPerPoint: Math.max(1, Math.min(500, Math.round(rupeesPerPoint) || 10)),
    }));
  };

  const addCustomReward = (reward: Omit<RewardItem, 'id'>) => {
    const newReward: RewardItem = {
      ...reward,
      id: `rew_${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      rewards: [...prev.rewards, newReward],
    }));
  };

  const redeemReward = (reward: RewardItem): RedemptionRecord => {
    const now = new Date();
    const formatted = now.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
    const record: RedemptionRecord = {
      id: `red_${Date.now()}`,
      rewardId: reward.id,
      title: reward.title,
      pointsSpent: reward.pointsCost,
      rupeeValue: reward.pointsCost * state.rupeesPerPoint,
      upiHandle: state.upiHandle,
      redeemedAt: formatted,
    };
    setState((prev) => ({
      ...prev,
      redemptions: [record, ...prev.redemptions],
    }));
    return record;
  };

  const undoRedemption = (redemptionId: string) => {
    setState((prev) => ({
      ...prev,
      redemptions: prev.redemptions.filter((r) => r.id !== redemptionId),
    }));
  };

  const setMonthlyPct = (pct: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    setState((prev) => ({ ...prev, monthlyPct: clamped }));
  };

  const updateUpiAccount = (upiHandle: string, provider: UpiProvider) => {
    const trimmed = upiHandle.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      upiHandle: trimmed,
      upiProvider: provider,
      upiVerifyLabel: `Verified: ${trimmed} (${provider})`,
    }));
  };

  const claimMonthlyPayout = (pct: number, amount: number): MonthlyPayoutRecord => {
    const newRecord: MonthlyPayoutRecord = {
      id: `pay_dec_2026_${Date.now()}`,
      monthLabel: 'December 2026',
      pct,
      upiHandle: state.upiHandle,
      amount,
      status: 'queued',
    };
    setState((prev) => {
      const withoutPrevDec = prev.payoutHistory.filter(
        (p) => p.monthLabel !== 'December 2026'
      );
      return {
        ...prev,
        payoutHistory: [newRecord, ...withoutPrevDec],
      };
    });
    return newRecord;
  };

  return {
    state,
    setSelectedDayIdx,
    toggleCoreHabit,
    setStudyBlocks,
    setScreenHours,
    toggleSelfControlSlip,
    addCustomHabit,
    toggleCustomHabit,
    removeCustomHabit,
    resetDay,
    saveDayCheckin,
    setDayNotes,
    markDayLogged,
    setMonthlyPct,
    updateUpiAccount,
    claimMonthlyPayout,
    updateRewardSettings,
    addCustomReward,
    redeemReward,
    undoRedemption,
  };
}
