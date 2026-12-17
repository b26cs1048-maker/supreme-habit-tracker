import { useEffect, useState } from 'react';
import {
  createEmptyDayRecord,
  createInitialState,
  getTodayKey,
  parseDateKey,
} from '../data/initialData';
import type {
  CoreHabitId,
  DayRecord,
  MonthlyPayoutRecord,
  SankalpState,
  UpiProvider,
} from '../types/habit';

// v2 uses real calendar dates (YYYY-MM-DD) and starts cleanly at 0 points
const STORAGE_KEY = 'sankalp_habit_tracker_v2';

function loadInitialState(): SankalpState {
  const fallback = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SankalpState>;

    const recordsByDate: Record<string, DayRecord> = {};
    if (parsed.recordsByDate && typeof parsed.recordsByDate === 'object') {
      for (const [k, v] of Object.entries(parsed.recordsByDate)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === 'object') {
          recordsByDate[k] = {
            ...createEmptyDayRecord(k),
            ...v,
            dateKey: k,
          };
        }
      }
    }

    return {
      recordsByDate,
      selectedDate: getTodayKey(), // Always open on today's real date
      personalHabitName:
        typeof parsed.personalHabitName === 'string' ? parsed.personalHabitName : '',
      customHabits: Array.isArray(parsed.customHabits) ? parsed.customHabits : [],
      upiHandle: typeof parsed.upiHandle === 'string' ? parsed.upiHandle : '',
      upiProvider:
        parsed.upiProvider === 'PhonePe' ||
        parsed.upiProvider === 'Paytm' ||
        parsed.upiProvider === 'Other UPI'
          ? parsed.upiProvider
          : 'PhonePe',
      upiVerified: Boolean(parsed.upiVerified),
      payoutHistory: Array.isArray(parsed.payoutHistory) ? parsed.payoutHistory : [],
    };
  } catch {
    return fallback;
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

  const getRecord = (dateKey: string): DayRecord => {
    const existing = state.recordsByDate[dateKey];
    if (existing) {
      return {
        ...existing,
        personalHabitName: existing.personalHabitName || state.personalHabitName,
      };
    }
    return createEmptyDayRecord(dateKey, state.personalHabitName);
  };

  const setSelectedDate = (dateKey: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
    setState((prev) => ({ ...prev, selectedDate: dateKey }));
  };

  const updateDay = (dateKey: string, updater: (day: DayRecord) => DayRecord) => {
    setState((prev) => {
      const base =
        prev.recordsByDate[dateKey] ??
        createEmptyDayRecord(dateKey, prev.personalHabitName);
      const next = updater({
        ...base,
        personalHabitName: base.personalHabitName || prev.personalHabitName,
      });
      return {
        ...prev,
        recordsByDate: {
          ...prev.recordsByDate,
          [dateKey]: {
            ...next,
            dateKey,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const toggleCoreHabit = (habitId: CoreHabitId, dateKey = state.selectedDate) => {
    updateDay(dateKey, (d) => ({ ...d, [habitId]: !d[habitId] }));
  };

  const setPersonalHabitName = (name: string, dateKey = state.selectedDate) => {
    setState((prev) => {
      const existing = prev.recordsByDate[dateKey];
      const nextRecords = existing
        ? {
            ...prev.recordsByDate,
            [dateKey]: {
              ...existing,
              personalHabitName: name,
              updatedAt: new Date().toISOString(),
            },
          }
        : prev.recordsByDate;

      return {
        ...prev,
        personalHabitName: name,
        recordsByDate: nextRecords,
      };
    });
  };

  const togglePersonalHabit = (dateKey = state.selectedDate) => {
    updateDay(dateKey, (d) => ({
      ...d,
      personalHabitDone: !d.personalHabitDone,
      personalHabitName: d.personalHabitName || state.personalHabitName,
    }));
  };

  const setStudyBlocks = (blocks: number, dateKey = state.selectedDate) => {
    const clamped = Math.max(0, Math.min(3, Math.round(blocks)));
    updateDay(dateKey, (d) => ({ ...d, studyBlocks: clamped }));
  };

  const setScreenHours = (hours: number, dateKey = state.selectedDate) => {
    const clamped = Math.max(0, Math.min(12, Math.round(hours)));
    updateDay(dateKey, (d) => ({ ...d, screenHours: clamped }));
  };

  const toggleSelfControlSlip = (dateKey = state.selectedDate) => {
    updateDay(dateKey, (d) => ({ ...d, slip: !d.slip }));
  };

  const addCustomHabit = (label: string, dateKey = state.selectedDate) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const id = `custom_${Date.now()}`;
    setState((prev) => {
      const base =
        prev.recordsByDate[dateKey] ??
        createEmptyDayRecord(dateKey, prev.personalHabitName);
      return {
        ...prev,
        customHabits: [...prev.customHabits, { id, label: trimmed, pts: 1 }],
        recordsByDate: {
          ...prev.recordsByDate,
          [dateKey]: {
            ...base,
            customDone: [...base.customDone, id],
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const toggleCustomHabit = (habitId: string, dateKey = state.selectedDate) => {
    updateDay(dateKey, (d) => {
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
    setState((prev) => {
      const updatedRecords: Record<string, DayRecord> = {};
      for (const [k, rec] of Object.entries(prev.recordsByDate)) {
        updatedRecords[k] = {
          ...rec,
          customDone: rec.customDone.filter((id) => id !== habitId),
        };
      }
      return {
        ...prev,
        customHabits: prev.customHabits.filter((h) => h.id !== habitId),
        recordsByDate: updatedRecords,
      };
    });
  };

  const resetDay = (dateKey = state.selectedDate) => {
    setState((prev) => ({
      ...prev,
      recordsByDate: {
        ...prev.recordsByDate,
        [dateKey]: createEmptyDayRecord(dateKey, prev.personalHabitName),
      },
    }));
  };

  const setDayNotes = (
    payload: { studyNote?: string; reflectionNote?: string },
    dateKey = state.selectedDate
  ) => {
    updateDay(dateKey, (d) => ({
      ...d,
      studyNote: payload.studyNote !== undefined ? payload.studyNote : d.studyNote,
      reflectionNote:
        payload.reflectionNote !== undefined ? payload.reflectionNote : d.reflectionNote,
    }));
  };

  const saveDayCheckin = (
    payload: { studyNote: string; reflectionNote: string },
    dateKey = state.selectedDate
  ) => {
    updateDay(dateKey, (d) => ({
      ...d,
      studyNote: payload.studyNote,
      reflectionNote: payload.reflectionNote,
      checkedIn: true,
    }));
  };

  const markDayLogged = (dateKey = state.selectedDate) => {
    updateDay(dateKey, (d) => ({ ...d, checkedIn: true }));
  };

  const updateUpiAccount = (upiHandle: string, provider: UpiProvider) => {
    const trimmed = upiHandle.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      upiHandle: trimmed,
      upiProvider: provider,
      upiVerified: true,
    }));
  };

  const claimMonthlyPayout = (
    monthKey: string,
    monthLabel: string,
    pct: number,
    amount: number
  ): MonthlyPayoutRecord => {
    const nowLabel = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const newRecord: MonthlyPayoutRecord = {
      id: `pay_${monthKey}_${Date.now()}`,
      monthKey,
      monthLabel,
      pct,
      upiHandle: state.upiHandle,
      amount,
      status: 'queued',
      claimedAt: nowLabel,
    };
    setState((prev) => {
      const filtered = prev.payoutHistory.filter((p) => p.monthKey !== monthKey);
      return {
        ...prev,
        payoutHistory: [newRecord, ...filtered],
      };
    });
    return newRecord;
  };

  const getLoggedDatesSorted = (): DayRecord[] => {
    return Object.values(state.recordsByDate).sort((a, b) =>
      parseDateKey(b.dateKey).getTime() - parseDateKey(a.dateKey).getTime()
    );
  };

  return {
    state,
    getRecord,
    setSelectedDate,
    toggleCoreHabit,
    setPersonalHabitName,
    togglePersonalHabit,
    setStudyBlocks,
    setScreenHours,
    toggleSelfControlSlip,
    addCustomHabit,
    toggleCustomHabit,
    removeCustomHabit,
    resetDay,
    setDayNotes,
    saveDayCheckin,
    markDayLogged,
    updateUpiAccount,
    claimMonthlyPayout,
    getLoggedDatesSorted,
  };
}
