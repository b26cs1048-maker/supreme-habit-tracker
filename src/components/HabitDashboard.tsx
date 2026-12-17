import { useState, type FormEvent } from 'react';
import {
  CORE_HABITS,
  buildVerdictDetail,
  calcDayStats,
  calcScreenPenalty,
  round1,
} from '../data/initialData';
import type { CoreHabitId, CustomHabit, DayRecord } from '../types/habit';

interface HabitDashboardProps {
  weekData: DayRecord[];
  customHabits: CustomHabit[];
  selectedDayIdx: number;
  onSelectDay: (idx: number) => void;
  onToggleCoreHabit: (habitId: CoreHabitId) => void;
  onSetStudyBlocks: (blocks: number) => void;
  onSetScreenHours: (hours: number) => void;
  onToggleSelfControlSlip: () => void;
  onAddCustomHabit: (label: string) => void;
  onToggleCustomHabit: (habitId: string) => void;
  onRemoveCustomHabit: (habitId: string) => void;
  onResetDay: () => void;
  onLogDay: () => void;
}

const SCREEN_TIERS = [
  { tierHours: 2, label: '≤2h (0 pt)' },
  { tierHours: 3, label: '2–4h (-1 pt)' },
  { tierHours: 5, label: '4–6h (-2 pts)' },
  { tierHours: 7, label: '6h+ (-3 pts)' },
];

export function HabitDashboard({
  weekData,
  customHabits,
  selectedDayIdx,
  onSelectDay,
  onToggleCoreHabit,
  onSetStudyBlocks,
  onSetScreenHours,
  onToggleSelfControlSlip,
  onAddCustomHabit,
  onToggleCustomHabit,
  onRemoveCustomHabit,
  onResetDay,
  onLogDay,
}: HabitDashboardProps) {
  const [newHabitText, setNewHabitText] = useState('');
  const [feedback, setFeedback] = useState('Changes update your weekly chart live.');

  const day = weekData[selectedDayIdx];
  const stats = calcDayStats(day);

  const allStats = weekData.map(calcDayStats);
  const totalNet = round1(allStats.reduce((sum, s) => sum + s.net, 0));
  const avgNet = (totalNet / 7).toFixed(1);
  const greenDays = allStats.filter((s) => s.net >= 4).length;

  const activeTierIdx =
    day.screenHours <= 2 ? 0 : day.screenHours <= 4 ? 1 : day.screenHours <= 6 ? 2 : 3;

  const heroNetColor =
    stats.net >= 4
      ? 'text-success'
      : stats.net >= 1
        ? 'text-light-primary'
        : 'text-light-error';

  const heroVerdictText =
    stats.net >= 6 ? 'Crushing it today' : stats.net >= 3 ? 'Solid momentum' : 'Needs a reset';

  const weeklyStatusText =
    greenDays >= 5 ? 'Sahi ja rahe ho!' : greenDays >= 3 ? 'Keep pushing!' : 'Focus needed';

  const verdictHeadline =
    greenDays >= 5
      ? `Strong week—${greenDays} of 7 days in the green`
      : greenDays >= 3
        ? `Steady week—${greenDays} of 7 days in the green`
        : `Rebuild week—${greenDays} of 7 days in the green`;

  const verdictDetail = buildVerdictDetail(weekData, totalNet);

  const matrixRows: {
    name: string;
    check: (d: DayRecord) => boolean;
    type: 'pos' | 'neg';
  }[] = [
    { name: 'Wake Up', check: (d) => d.wake, type: 'pos' },
    { name: 'Fresh Up', check: (d) => d.fresh, type: 'pos' },
    { name: 'Study (4h+)', check: (d) => d.studyBlocks >= 2, type: 'pos' },
    { name: 'Gym', check: (d) => d.gym, type: 'pos' },
    { name: 'Jaldi Sona', check: (d) => d.sleep, type: 'pos' },
    { name: 'Screen Penalty', check: (d) => calcScreenPenalty(d.screenHours) > 0, type: 'neg' },
  ];

  const handleAddHabitSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newHabitText.trim()) return;
    onAddCustomHabit(newHabitText);
    setNewHabitText('');
    setFeedback(`Added "${newHabitText.trim()}" (+1 pt) to ${day.short}.`);
  };

  const handleResetClick = () => {
    onResetDay();
    setFeedback('Day cleared. Ready to log fresh.');
  };

  const handleSaveClick = () => {
    onLogDay();
    setFeedback(
      `Saved ${day.short}: ${stats.net >= 0 ? `+${stats.net}` : stats.net} net points.`
    );
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 flex flex-col gap-6">
      {/* Week Day Selector */}
      <nav aria-label="Week day selector" className="flex flex-wrap items-center gap-2">
        {weekData.map((d, idx) => {
          const active = idx === selectedDayIdx;
          return (
            <button
              key={d.key}
              type="button"
              aria-pressed={active}
              onClick={() => {
                onSelectDay(idx);
                setFeedback('Changes update your weekly chart live.');
              }}
              className={
                active
                  ? 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer'
                  : 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-light-surface-container cursor-pointer'
              }
            >
              <span>{d.short}</span>
            </button>
          );
        })}
      </nav>

      {/* Top Score Hero Bar */}
      <section aria-label="Daily score summary" className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        {/* Net Score Card */}
        <article className="md:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col justify-between gap-4 h-full">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                {day.full}
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Did you crush it today?
              </h2>
            </div>
            <div className="text-right shrink-0">
              <div className={`font-mono text-display-lg tabular-nums ${heroNetColor}`}>
                {stats.net >= 0 ? `+${stats.net}` : stats.net}
              </div>
              <span className="font-label text-label-md text-light-on-surface-variant">
                out of 10 pts
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-light-outline-variant">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-mono text-mono-md tabular-nums">
              +{stats.earned} earned
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container font-mono text-mono-md tabular-nums">
              {stats.penalty === 0 ? '0 penalty' : `-${stats.penalty} penalty`}
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant ml-auto">
              {heroVerdictText}
            </span>
          </div>
        </article>

        {/* Study Focus Meter */}
        <article className="md:col-span-4 bg-light-surface-container-low rounded-md p-6 flex flex-col justify-between gap-4 h-full">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-title-lg text-light-secondary" aria-hidden="true">
                menu_book
              </span>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Study Progress
              </h3>
            </div>
            <span className="font-mono text-mono-lg text-light-secondary tabular-nums">
              {day.studyBlocks * 2}h / 6h
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-3 gap-2" aria-label={`${day.studyBlocks} of 3 study blocks completed`}>
              {[0, 1, 2].map((segIdx) => (
                <div
                  key={segIdx}
                  className={
                    segIdx < day.studyBlocks
                      ? 'h-2.5 rounded-full bg-light-secondary transition-colors duration-state-change'
                      : 'h-2.5 rounded-full bg-light-surface-container-highest transition-colors duration-state-change'
                  }
                />
              ))}
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              +1 pt for every 2 hours of deep study (max +3 pts/day).
            </p>
          </div>
        </article>

        {/* Weekly Total Card */}
        <article className="md:col-span-3 bg-light-surface-container-low rounded-md p-6 flex flex-col justify-between gap-4 h-full">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-headline text-title-lg text-light-on-surface">7-Day Score</h3>
            <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
              insights
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-display-lg text-light-on-surface tabular-nums">
              {totalNet}
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              / 70 max
            </span>
          </div>
          <p className="text-on-success-container bg-success-container px-3 py-1 rounded-full self-start font-label text-label-md">
            {weeklyStatusText}
          </p>
        </article>
      </section>

      {/* Split Action & Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Daily Habit Logger (7 cols) */}
        <section aria-label="Daily habit logger" className="lg:col-span-7 flex flex-col gap-6">
          {/* Positive Habits Card */}
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Daily Positive Habits
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Tap a habit to record it for the selected day.
                </p>
              </div>
              <span className="font-mono text-mono-md text-on-success-container bg-success-container px-3 py-1 rounded-full tabular-nums">
                +{stats.earned} pts
              </span>
            </header>

            {/* Core Habit Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CORE_HABITS.map((h) => {
                const done = day[h.id];
                return (
                  <button
                    key={h.id}
                    type="button"
                    aria-pressed={done}
                    onClick={() => onToggleCoreHabit(h.id)}
                    className={
                      done
                        ? 'bg-light-surface-container-lowest border border-success rounded-md p-4 flex items-center justify-between gap-3 cursor-pointer text-left transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                        : 'bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex items-center justify-between gap-3 cursor-pointer text-left transition-colors duration-state-change ease-state-change hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                    }
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={
                          done
                            ? 'w-9 h-9 rounded-md flex items-center justify-center shrink-0 bg-success-container text-on-success-container'
                            : 'w-9 h-9 rounded-md flex items-center justify-center shrink-0 bg-light-surface-container-highest text-light-on-surface-variant'
                        }
                      >
                        <span
                          className={`material-symbols-outlined text-title-md ${done ? 'icon-filled' : ''}`}
                          aria-hidden="true"
                        >
                          {done ? 'check_circle' : h.icon}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-body text-title-md text-light-on-surface truncate">
                          {h.label}
                        </span>
                        <span className="font-body text-body-md text-light-on-surface-variant truncate">
                          {h.desc}
                        </span>
                      </div>
                    </div>
                    <span
                      className={
                        done
                          ? 'font-mono text-mono-md px-2.5 py-1 rounded-full tabular-nums shrink-0 bg-success-container text-on-success-container'
                          : 'font-mono text-mono-md px-2.5 py-1 rounded-full tabular-nums shrink-0 bg-light-surface-container-highest text-light-on-surface-variant'
                      }
                    >
                      +{h.pts} pt
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Study 2h-Block Stepper Row */}
            <div className="bg-light-surface-container-low rounded-md p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    school
                  </span>
                </div>
                <div>
                  <h3 className="font-body text-title-md text-light-on-surface">
                    Study Sessions
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    +1 pt per 2 hours (up to +3 pts)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  role="group"
                  aria-labelledby="stp-study-label"
                  className="inline-flex items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-[8px] px-2.5 py-1.5"
                >
                  <span
                    id="stp-study-label"
                    className="font-label text-label-md text-light-on-surface-variant"
                  >
                    2h Blocks
                  </span>
                  <button
                    type="button"
                    aria-label="Decrease study blocks"
                    disabled={day.studyBlocks <= 0}
                    onClick={() => onSetStudyBlocks(day.studyBlocks - 1)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] bg-light-surface-container-low border border-light-outline-variant text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      remove
                    </span>
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={3}
                    step={1}
                    value={day.studyBlocks}
                    aria-label="2h Study Blocks"
                    onChange={(e) => onSetStudyBlocks(parseInt(e.target.value, 10) || 0)}
                    className="w-10 text-center bg-transparent border-0 p-0 font-mono text-mono-md text-light-on-surface tabular-nums focus:outline-none focus:ring-0"
                  />
                  <button
                    type="button"
                    aria-label="Increase study blocks"
                    disabled={day.studyBlocks >= 3}
                    onClick={() => onSetStudyBlocks(day.studyBlocks + 1)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] bg-light-primary text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary-container disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      add
                    </span>
                  </button>
                </div>
                <span className="font-mono text-mono-md px-3 py-1 rounded-full bg-success-container text-on-success-container tabular-nums">
                  +{stats.studyPts} pt{stats.studyPts === 1 ? '' : 's'}
                </span>
              </div>
            </div>

            {/* Custom Habits Section */}
            <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-body text-title-md text-light-on-surface">
                    Custom Habits (+1 pt each)
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Your personal bonus habits—reading, meditation, revision.
                  </p>
                </div>
              </div>

              {customHabits.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {customHabits.map((ch) => {
                    const active = day.customDone.includes(ch.id);
                    return (
                      <div
                        key={ch.id}
                        className={
                          active
                            ? 'inline-flex items-center rounded-full bg-success-container border border-success text-on-success-container font-label text-label-md transition-colors duration-state-change'
                            : 'inline-flex items-center rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-md transition-colors duration-state-change hover:bg-light-surface-container'
                        }
                      >
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() => onToggleCustomHabit(ch.id)}
                          className="inline-flex items-center gap-2 pl-3.5 pr-2 py-1.5 cursor-pointer focus-visible:outline-none"
                        >
                          <span
                            className={`material-symbols-outlined text-body-md ${active ? 'icon-filled' : ''}`}
                            aria-hidden="true"
                          >
                            {active ? 'check_circle' : 'radio_button_unchecked'}
                          </span>
                          <span>{ch.label} (+1 pt)</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${ch.label}`}
                          onClick={() => onRemoveCustomHabit(ch.id)}
                          className="pr-2.5 pl-1 py-1.5 opacity-60 hover:opacity-100 cursor-pointer focus-visible:outline-none"
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            close
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <form onSubmit={handleAddHabitSubmit} className="flex flex-wrap items-center gap-2 mt-1">
                <input
                  type="text"
                  value={newHabitText}
                  onChange={(e) => setNewHabitText(e.target.value)}
                  placeholder="Add a habit (e.g. Revise notes 30m)"
                  aria-label="New custom habit name"
                  maxLength={60}
                  className="flex-1 min-w-[200px] rounded-[8px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[8px] bg-light-surface-variant text-light-on-surface-variant font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary hover:text-light-on-primary whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add
                  </span>
                  <span>Add Habit</span>
                </button>
              </form>
            </div>
          </article>

          {/* Negative Marking Card */}
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Negative Marking
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Honest deductions for excess screen time and self-control slips.
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-on-error-container bg-light-error-container px-3 py-1 rounded-full tabular-nums">
                {stats.penalty === 0
                  ? '0 pts'
                  : `-${stats.penalty} pt${stats.penalty === 1 ? '' : 's'}`}
              </span>
            </header>

            {/* Screen Time Tiered Penalty */}
            <div className="bg-light-surface-container-low rounded-md p-4 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      smartphone
                    </span>
                  </div>
                  <div>
                    <h3 className="font-body text-title-md text-light-on-surface">
                      Non-Study Screen Time
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Safe up to 2h. Tiered penalty: -1 pt per extra hour/tier.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    role="group"
                    aria-labelledby="stp-screen-label"
                    className="inline-flex items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-[8px] px-2.5 py-1.5"
                  >
                    <span
                      id="stp-screen-label"
                      className="font-label text-label-md text-light-on-surface-variant"
                    >
                      Hours
                    </span>
                    <button
                      type="button"
                      aria-label="Decrease screen time hours"
                      disabled={day.screenHours <= 0}
                      onClick={() => onSetScreenHours(day.screenHours - 1)}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] bg-light-surface-container-low border border-light-outline-variant text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        remove
                      </span>
                    </button>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={12}
                      step={1}
                      value={day.screenHours}
                      aria-label="Screen time hours"
                      onChange={(e) => onSetScreenHours(parseInt(e.target.value, 10) || 0)}
                      className="w-10 text-center bg-transparent border-0 p-0 font-mono text-mono-md text-light-on-surface tabular-nums focus:outline-none focus:ring-0"
                    />
                    <button
                      type="button"
                      aria-label="Increase screen time hours"
                      disabled={day.screenHours >= 12}
                      onClick={() => onSetScreenHours(day.screenHours + 1)}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] bg-light-error text-light-on-error transition-colors duration-state-change ease-state-change hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        add
                      </span>
                    </button>
                  </div>
                  <span
                    className={
                      stats.screenPenalty === 0
                        ? 'font-mono text-mono-md px-3 py-1 rounded-full bg-success-container text-on-success-container tabular-nums'
                        : 'font-mono text-mono-md px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container tabular-nums'
                    }
                  >
                    {stats.screenPenalty === 0
                      ? '0 pts'
                      : `-${stats.screenPenalty} pt${stats.screenPenalty === 1 ? '' : 's'}`}
                  </span>
                </div>
              </div>

              {/* Tier Visual Guide */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                {SCREEN_TIERS.map((tier, idx) => {
                  const isSelected = idx === activeTierIdx;
                  const cls =
                    idx === 0 && isSelected
                      ? 'px-2 py-1.5 rounded-[8px] bg-success-container border border-success font-label text-label-md text-on-success-container cursor-pointer transition-colors duration-state-change'
                      : isSelected
                        ? 'px-2 py-1.5 rounded-[8px] bg-light-error-container border border-light-error font-label text-label-md text-light-on-error-container cursor-pointer transition-colors duration-state-change'
                        : 'px-2 py-1.5 rounded-[8px] bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer transition-colors duration-state-change';

                  return (
                    <button
                      key={tier.label}
                      type="button"
                      onClick={() => onSetScreenHours(tier.tierHours)}
                      className={cls}
                    >
                      {tier.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Self-Control Slip (-1 pt) */}
            <button
              type="button"
              aria-pressed={day.slip}
              onClick={onToggleSelfControlSlip}
              className={
                day.slip
                  ? 'bg-light-error-container border border-light-error rounded-md p-4 flex items-center justify-between gap-4 cursor-pointer text-left transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-center justify-between gap-4 cursor-pointer text-left transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
              }
            >
              <div className="flex items-center gap-3">
                <div
                  className={
                    day.slip
                      ? 'w-10 h-10 rounded-md bg-light-error text-light-on-error flex items-center justify-center shrink-0'
                      : 'w-10 h-10 rounded-md bg-light-surface-container text-light-on-surface-variant flex items-center justify-center shrink-0'
                  }
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    shield
                  </span>
                </div>
                <div>
                  <h3 className="font-body text-title-md text-light-on-surface">
                    Self-Control Slip (Masturbation)
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Mark only if you slipped today. Stay honest with yourself.
                  </p>
                </div>
              </div>
              <span
                className={
                  day.slip
                    ? 'font-mono text-mono-md px-3 py-1 rounded-full bg-light-error text-light-on-error tabular-nums shrink-0'
                    : 'font-mono text-mono-md px-3 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant tabular-nums shrink-0'
                }
              >
                {day.slip ? '-1 pt' : '0 pts'}
              </span>
            </button>

            {/* Action Footer */}
            <footer className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
              <span className="font-body text-body-md text-light-on-surface-variant" role="status">
                {feedback}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleResetClick}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Reset Day</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveClick}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Log Today&apos;s Score</span>
                </button>
              </div>
            </footer>
          </article>
        </section>

        {/* RIGHT COLUMN: Weekly Analysis & Review (5 cols) */}
        <aside aria-label="Weekly habit analysis" className="lg:col-span-5 flex flex-col gap-6">
          {/* Weekly Verdict Card */}
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
            <header className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Weekly Review
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Dec 11 – Dec 17 • Sahi kiya ki nahi?
                </p>
              </div>
              <span className="font-mono text-mono-md px-3 py-1 rounded-full bg-success-container text-on-success-container tabular-nums shrink-0">
                Avg {totalNet >= 0 ? '+' : ''}
                {avgNet}/day
              </span>
            </header>

            {/* Verdict Callout */}
            <div className="bg-light-surface-container-low rounded-md p-4 flex items-start gap-3">
              <span
                className="material-symbols-outlined icon-filled text-headline-md text-light-primary mt-0.5 shrink-0"
                aria-hidden="true"
              >
                verified
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-body text-title-md text-light-on-surface">
                  {verdictHeadline}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {verdictDetail}
                </p>
              </div>
            </div>

            {/* 7-Day Net Score Bar Chart */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-label text-label-lg text-light-on-surface">
                  Daily Net Points
                </h3>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Click a bar to inspect
                </span>
              </div>
              <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4 pb-2 px-2 bg-light-surface-container-low rounded-md">
                {weekData.map((d, idx) => {
                  const st = allStats[idx];
                  const pct = Math.max(8, Math.min(100, Math.round((Math.max(0, st.net) / 10) * 100)));
                  const isSelected = idx === selectedDayIdx;
                  const barColor =
                    st.net >= 5
                      ? 'bg-success'
                      : st.net >= 2
                        ? 'bg-light-primary'
                        : 'bg-light-error';

                  return (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => {
                        onSelectDay(idx);
                        setFeedback('Changes update your weekly chart live.');
                      }}
                      className="flex flex-col items-center justify-end gap-1.5 h-full group focus-visible:outline-none cursor-pointer"
                      aria-label={`Inspect ${d.full}: ${st.net >= 0 ? `+${st.net}` : st.net} points`}
                    >
                      <span
                        className={`font-mono text-label-md tabular-nums ${
                          isSelected
                            ? 'text-light-on-surface font-bold'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {st.net >= 0 ? `+${st.net}` : st.net}
                      </span>
                      <div className="w-full flex-1 flex items-end justify-center">
                        <div
                          className={`w-full max-w-[28px] rounded-t-[8px] transition-all duration-state-change ${barColor} ${
                            isSelected
                              ? 'ring-2 ring-light-on-surface ring-offset-1'
                              : 'opacity-85 group-hover:opacity-100'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span
                        className={`font-label text-label-md ${
                          isSelected
                            ? 'text-light-primary font-bold'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {d.chartLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </article>

          {/* 7-Day Habit Consistency Matrix */}
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Habit Breakdown (7 Days)
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Spot which habits held steady and where you slipped.
                </p>
              </div>
            </header>

            <div className="flex flex-col gap-3">
              {matrixRows.map((row) => (
                <div key={row.name} className="flex items-center justify-between gap-3">
                  <span className="font-body text-body-md text-light-on-surface w-28 shrink-0">
                    {row.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {weekData.map((d, idx) => {
                      const hit = row.check(d);
                      const cellCls =
                        row.type === 'pos'
                          ? hit
                            ? 'bg-success'
                            : 'bg-light-surface-container-highest'
                          : hit
                            ? 'bg-light-error'
                            : 'bg-light-surface-container-low border border-light-outline-variant';

                      return (
                        <button
                          key={d.key}
                          type="button"
                          onClick={() => onSelectDay(idx)}
                          title={`${d.short}: ${row.name} — ${
                            row.type === 'pos'
                              ? hit
                                ? 'Done'
                                : 'Missed'
                              : hit
                                ? 'Penalty'
                                : 'Clean'
                          }`}
                          aria-label={`${d.short} ${row.name}`}
                          className={`w-5 h-5 rounded-sm ${cellCls} inline-block cursor-pointer transition-transform duration-state-change hover:scale-110 ${
                            idx === selectedDayIdx ? 'ring-1 ring-light-on-surface ring-offset-1' : ''
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Point Legend */}
            <div className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2 font-label text-label-md text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-success inline-block" /> Done
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-light-surface-container-highest inline-block" /> Missed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-light-error inline-block" /> Penalty
              </span>
            </div>
          </article>
        </aside>
      </div>
    </main>
  );
}
