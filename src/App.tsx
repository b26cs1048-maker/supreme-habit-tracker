import { useEffect, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { DailyCheckinView } from './components/DailyCheckinView';
import { HabitDashboard } from './components/HabitDashboard';
import { UpiRewardsView } from './components/UpiRewardsView';
import {
  calcCurrentStreak,
  calcMonthConsistency,
  getTodayKey,
} from './data/initialData';
import { useSankalpStore } from './hooks/useSankalpStore';
import type { NavTab } from './types/habit';

const TAB_TITLES: Record<NavTab, string> = {
  dashboard: 'Sankalp – Student Habit & Study Point Tracker for India',
  checkin: 'Daily Check-in – Sankalp Student Habit Tracker',
  rewards: 'UPI Rewards & Monthly Payouts – Sankalp',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  useEffect(() => {
    document.title = TAB_TITLES[activeTab];
    const canonicalUrl = window.location.origin + window.location.pathname;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = canonicalUrl;
  }, [activeTab]);

  const {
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
  } = useSankalpStore();

  const todayKey = getTodayKey();
  const streakDays = calcCurrentStreak(state.recordsByDate, todayKey);
  const monthSummary = calcMonthConsistency(state.recordsByDate, state.selectedDate);
  const selectedDayRecord = getRecord(state.selectedDate);
  const loggedHistory = getLoggedDatesSorted();

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased">
      <AppHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        streakDays={streakDays}
      />

      {activeTab === 'dashboard' && (
        <HabitDashboard
          selectedDate={state.selectedDate}
          personalHabitName={state.personalHabitName}
          customHabits={state.customHabits}
          getRecord={getRecord}
          loggedHistory={loggedHistory}
          onSelectDate={setSelectedDate}
          onToggleCoreHabit={toggleCoreHabit}
          onSetPersonalHabitName={setPersonalHabitName}
          onTogglePersonalHabit={togglePersonalHabit}
          onSetStudyBlocks={setStudyBlocks}
          onSetScreenHours={setScreenHours}
          onToggleSelfControlSlip={toggleSelfControlSlip}
          onAddCustomHabit={addCustomHabit}
          onToggleCustomHabit={toggleCustomHabit}
          onRemoveCustomHabit={removeCustomHabit}
          onResetDay={resetDay}
          onLogDay={markDayLogged}
        />
      )}

      {activeTab === 'checkin' && (
        <DailyCheckinView
          selectedDate={state.selectedDate}
          day={selectedDayRecord}
          personalHabitName={state.personalHabitName}
          customHabits={state.customHabits}
          onSelectDate={setSelectedDate}
          onToggleCoreHabit={toggleCoreHabit}
          onSetPersonalHabitName={setPersonalHabitName}
          onTogglePersonalHabit={togglePersonalHabit}
          onSetStudyBlocks={setStudyBlocks}
          onSetScreenHours={setScreenHours}
          onToggleSelfControlSlip={toggleSelfControlSlip}
          onAddCustomHabit={addCustomHabit}
          onToggleCustomHabit={toggleCustomHabit}
          onRemoveCustomHabit={removeCustomHabit}
          onSetDayNotes={setDayNotes}
          onResetDay={resetDay}
          onSaveCheckin={saveDayCheckin}
        />
      )}

      {activeTab === 'rewards' && (
        <UpiRewardsView
          monthSummary={monthSummary}
          upiHandle={state.upiHandle}
          upiProvider={state.upiProvider}
          upiVerified={state.upiVerified}
          payoutHistory={state.payoutHistory}
          onUpdateUpiAccount={updateUpiAccount}
          onClaimPayout={claimMonthlyPayout}
        />
      )}
    </div>
  );
}
