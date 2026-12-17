import { useEffect, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { DailyCheckinView } from './components/DailyCheckinView';
import { HabitDashboard } from './components/HabitDashboard';
import { UpiRewardsView } from './components/UpiRewardsView';
import { calcStreakDays } from './data/initialData';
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
  } = useSankalpStore();

  const streakDays = calcStreakDays(state.weekData);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased">
      <AppHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        streakDays={streakDays}
      />

      {activeTab === 'dashboard' && (
        <HabitDashboard
          weekData={state.weekData}
          customHabits={state.customHabits}
          selectedDayIdx={state.selectedDayIdx}
          onSelectDay={setSelectedDayIdx}
          onToggleCoreHabit={toggleCoreHabit}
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
          day={state.weekData[state.selectedDayIdx]}
          customHabits={state.customHabits}
          onToggleCoreHabit={toggleCoreHabit}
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
          monthlyPct={state.monthlyPct}
          upiHandle={state.upiHandle}
          upiProvider={state.upiProvider}
          upiVerifyLabel={state.upiVerifyLabel}
          payoutHistory={state.payoutHistory}
          onSetMonthlyPct={setMonthlyPct}
          onUpdateUpiAccount={updateUpiAccount}
          onClaimPayout={claimMonthlyPayout}
        />
      )}
    </div>
  );
}
