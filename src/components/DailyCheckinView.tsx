import { useState, type FormEvent } from 'react';
import {
  DEFAULT_PERSONAL_HABIT_PLACEHOLDER,
  addDays,
  calcDayStats,
  formatFullDate,
  formatShortDate,
  getTodayKey,
} from '../data/initialData';
import type { CoreHabitDef, CoreHabitId, CustomHabit, DayRecord } from '../types/habit';

interface DailyCheckinViewProps {
  selectedDate: string;
  day: DayRecord;
  personalHabitName: string;
  customHabits: CustomHabit[];
  onSelectDate: (dateKey: string) => void;
  onToggleCoreHabit: (habitId: CoreHabitId) => void;
  onSetPersonalHabitName: (name: string) => void;
  onTogglePersonalHabit: () => void;
  onSetStudyBlocks: (blocks: number) => void;
  onSetScreenHours: (hours: number) => void;
  onToggleSelfControlSlip: () => void;
  onAddCustomHabit: (label: string) => void;
  onToggleCustomHabit: (habitId: string) => void;
  onRemoveCustomHabit: (habitId: string) => void;
  onSetDayNotes: (payload: { studyNote?: string; reflectionNote?: string }) => void;
  onResetDay: () => void;
  onSaveCheckin: (payload: { studyNote: string; reflectionNote: string }) => void;
}

const MORNING_DEFS: CoreHabitDef[] = [
  { id: 'wake', label: 'Wake Up Early', desc: 'Before 6:30 AM', pts: 1, icon: 'wb_sunny' },
  { id: 'fresh', label: 'Fresh Up', desc: 'Morning routine', pts: 1, icon: 'water_drop' },
];

const EVENING_DEFS: CoreHabitDef[] = [
  { id: 'gym', label: 'Gym / Workout', desc: '45m+ training', pts: 1, icon: 'fitness_center' },
  { id: 'sleep', label: 'Jaldi Sona', desc: 'Sleep by 11:00 PM', pts: 1, icon: 'bedtime' },
  { id: 'readNew', label: 'Reading Something New', desc: 'Article or new topic', pts: 1, icon: 'auto_stories' },
  { id: 'bookRead', label: 'Book Reading', desc: '20+ pages daily', pts: 1, icon: 'menu_book' },
];

const SCREEN_TIER_CARDS = [
  { idx: 0, hours: 2, label: '0–2 Hours', penText: '0 pts', pen: 0 },
  { idx: 1, hours: 3, label: '2–4 Hours', penText: '-1 pt', pen: 1 },
  { idx: 2, hours: 5, label: '4–6 Hours', penText: '-2 pts', pen: 2 },
  { idx: 3, hours: 7, label: '6+ Hours', penText: '-3 pts', pen: 3 },
];

export function DailyCheckinView({
  selectedDate,
  day,
  personalHabitName,
  customHabits,
  onSelectDate,
  onToggleCoreHabit,
  onSetPersonalHabitName,
  onTogglePersonalHabit,
  onSetStudyBlocks,
  onSetScreenHours,
  onToggleSelfControlSlip,
  onAddCustomHabit,
  onToggleCustomHabit,
  onRemoveCustomHabit,
  onSetDayNotes,
  onResetDay,
  onSaveCheckin,
}: DailyCheckinViewProps) {
  const [newHabitText, setNewHabitText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const todayKey = getTodayKey();
  const stats = calcDayStats(day);
  const displayPersonalName = day.personalHabitName || personalHabitName;

  const morningPts = (day.wake ? 1 : 0) + (day.fresh ? 1 : 0);
  const personalPts = day.personalHabitDone ? 1 : 0;
  const customPts = day.customDone.length;
  const eveningPts =
    (day.gym ? 1 : 0) +
    (day.sleep ? 1 : 0) +
    (day.readNew ? 1 : 0) +
    (day.bookRead ? 1 : 0) +
    personalPts +
    customPts;

  const activeTierIdx =
    day.screenHours <= 2 ? 0 : day.screenHours <= 4 ? 1 : day.screenHours <= 6 ? 2 : 3;

  const netColorClass = !stats.hasActivity
    ? 'text-light-on-surface'
    : stats.net >= 4
      ? 'text-success'
      : stats.net >= 1
        ? 'text-light-primary'
        : 'text-light-error';

  const handleAddCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    const label = newHabitText.trim();
    if (!label) return;
    onAddCustomHabit(label);
    setNewHabitText('');
  };

  const handleClearForm = () => {
    onResetDay();
    setStatusMessage(`Cleared ${formatShortDate(selectedDate)}.`);
  };

  const handleSave = () => {
    onSaveCheckin({
      studyNote: day.studyNote,
      reflectionNote: day.reflectionNote,
    });
    const formattedNet = stats.net > 0 ? `+${stats.net}` : `${stats.net}`;
    setStatusMessage(
      `Check-in saved for ${formatShortDate(selectedDate)} (${formattedNet} net pts).`
    );
  };

  const renderToggleCard = (def: CoreHabitDef) => {
    const active = day[def.id];
    return (
      <button
        key={def.id}
        type="button"
        aria-pressed={active}
        onClick={() => onToggleCoreHabit(def.id)}
        className={
          active
            ? 'bg-light-surface-container-lowest border border-success rounded-md p-4 flex items-center justify-between gap-3 cursor-pointer text-left transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
            : 'bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex items-center justify-between gap-3 cursor-pointer text-left transition-colors duration-state-change ease-state-change hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
        }
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={
              active
                ? 'w-9 h-9 rounded-md flex items-center justify-center shrink-0 bg-success-container text-on-success-container'
                : 'w-9 h-9 rounded-md flex items-center justify-center shrink-0 bg-light-surface-container-highest text-light-on-surface-variant'
            }
          >
            <span
              className={`material-symbols-outlined text-title-md ${active ? 'icon-filled' : ''}`}
              aria-hidden="true"
            >
              {active ? 'check_circle' : def.icon}
            </span>
          </div>
          <div className="min-w-0">
            <div className="font-body text-title-md text-light-on-surface truncate">
              {def.label}
            </div>
            <div className="font-body text-body-md text-light-on-surface-variant truncate">
              {def.desc}
            </div>
          </div>
        </div>
        <span
          className={
            active
              ? 'font-mono text-mono-md px-2.5 py-1 rounded-full tabular-nums shrink-0 bg-success-container text-on-success-container'
              : 'font-mono text-mono-md px-2.5 py-1 rounded-full tabular-nums shrink-0 bg-light-surface-container-highest text-light-on-surface-variant'
          }
        >
          +{def.pts} pt
        </span>
      </button>
    );
  };

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-6 flex flex-col gap-6">
      {/* Date Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous day"
            onClick={() => {
              onSelectDate(addDays(selectedDate, -1));
              setStatusMessage(null);
            }}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_left
            </span>
          </button>
          <span className="font-label text-label-lg text-light-on-surface">
            {formatFullDate(selectedDate, todayKey)}
          </span>
          <button
            type="button"
            aria-label="Next day"
            disabled={selectedDate >= todayKey}
            onClick={() => {
              onSelectDate(addDays(selectedDate, 1));
              setStatusMessage(null);
            }}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md">
            <span className="material-symbols-outlined text-body-lg text-light-on-surface-variant" aria-hidden="true">
              calendar_month
            </span>
            <input
              type="date"
              value={selectedDate}
              max={todayKey}
              aria-label="Pick check-in date"
              onChange={(e) => {
                if (e.target.value) {
                  onSelectDate(e.target.value);
                  setStatusMessage(null);
                }
              }}
              className="bg-transparent border-0 p-0 font-mono text-label-md text-light-on-surface focus:outline-none focus:ring-0 cursor-pointer"
            />
          </label>
          {selectedDate !== todayKey && (
            <button
              type="button"
              onClick={() => {
                onSelectDate(todayKey);
                setStatusMessage(null);
              }}
              className="px-3 py-1.5 rounded-[8px] bg-light-surface-variant text-light-on-surface-variant font-label text-label-md hover:bg-light-primary hover:text-light-on-primary cursor-pointer"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* Live Check-in Score Banner */}
      <section
        aria-label="Live check-in score"
        className="bg-light-surface-container-low rounded-md p-6 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {selectedDate === todayKey ? "Today's Running Total" : `${formatShortDate(selectedDate)} Score`}
          </span>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Record every win and stay honest
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-mono-md px-3 py-1 rounded-full bg-success-container text-on-success-container tabular-nums">
              +{stats.earned} earned
            </span>
            <span className="font-mono text-mono-md px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container tabular-nums">
              {stats.penalty === 0 ? '0 penalty' : `-${stats.penalty} penalty`}
            </span>
          </div>
          <div className="text-right pl-4 border-l border-light-outline-variant">
            <div className={`font-mono text-display-lg tabular-nums ${netColorClass}`}>
              {stats.net > 0 ? `+${stats.net}` : stats.net}
            </div>
            <span className="font-label text-label-md text-light-on-surface-variant">
              out of 10 pts
            </span>
          </div>
        </div>
      </section>

      {/* Step 1: Morning Routine */}
      <section
        aria-label="Morning routine"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
      >
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
              wb_twilight
            </span>
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Morning Routine
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Start the day with +2 easy momentum points.
              </p>
            </div>
          </div>
          <span className="font-mono text-mono-md px-3 py-1 rounded-full bg-success-container text-on-success-container tabular-nums shrink-0">
            +{morningPts} pts
          </span>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {MORNING_DEFS.map(renderToggleCard)}
        </div>
      </section>

      {/* Step 2: Deep Study Blocks */}
      <section
        aria-label="Deep study blocks"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
      >
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-headline-md text-light-secondary" aria-hidden="true">
              menu_book
            </span>
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Study Sessions (+1 pt per 2h)
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Tap each 2-hour block you completed today (max +3 pts).
              </p>
            </div>
          </div>
          <span className="font-mono text-mono-md px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container tabular-nums shrink-0">
            +{stats.studyPts} pts ({day.studyBlocks * 2}h)
          </span>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((blockNum) => {
            const active = day.studyBlocks >= blockNum;
            return (
              <button
                key={blockNum}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onSetStudyBlocks(day.studyBlocks === blockNum ? blockNum - 1 : blockNum)
                }
                className={
                  active
                    ? 'rounded-md p-4 border border-light-secondary bg-light-surface-container-lowest flex items-center justify-between gap-3 text-left transition-colors duration-state-change ease-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                    : 'rounded-md p-4 border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-3 text-left transition-colors duration-state-change ease-state-change hover:bg-light-surface-container cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                }
              >
                <div>
                  <div className="font-body text-title-md text-light-on-surface">
                    Block {blockNum} (2h)
                  </div>
                  <div className="font-body text-body-md text-light-on-surface-variant">
                    {blockNum * 2}h total
                  </div>
                </div>
                <span
                  className={
                    active
                      ? 'font-mono text-mono-md px-2.5 py-1 rounded-full tabular-nums bg-light-secondary text-light-on-secondary'
                      : 'font-mono text-mono-md px-2.5 py-1 rounded-full tabular-nums bg-light-surface-container-highest text-light-on-surface-variant'
                  }
                >
                  +1 pt
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-1.5 pt-2">
          <label
            htmlFor="study-note"
            className="font-label text-label-md text-light-on-surface-variant"
          >
            What did you study on {formatShortDate(selectedDate)}? (optional)
          </label>
          <input
            type="text"
            id="study-note"
            value={day.studyNote}
            onChange={(e) => onSetDayNotes({ studyNote: e.target.value })}
            placeholder="e.g. DSA Graphs + Physics numericals"
            maxLength={140}
            className="w-full rounded-[8px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>
      </section>

      {/* Step 3: Health, Sleep, Personal Choice & Extra Bonus Habits */}
      <section
        aria-label="Health, sleep, and custom habits"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
      >
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-headline-md text-success" aria-hidden="true">
              directions_run
            </span>
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Health, Sleep &amp; Your Choice Habit
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Gym, Jaldi Sona, Reading, plus your personal 10th-point habit.
              </p>
            </div>
          </div>
          <span className="font-mono text-mono-md px-3 py-1 rounded-full bg-success-container text-on-success-container tabular-nums shrink-0">
            +{eveningPts} pts
          </span>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {EVENING_DEFS.map(renderToggleCard)}
        </div>

        {/* 10th Point Personal Choice Habit */}
        <div
          className={
            day.personalHabitDone
              ? 'bg-light-surface-container-lowest border border-success rounded-md p-4 flex flex-col gap-3'
              : 'bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex flex-col gap-3'
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={
                  day.personalHabitDone
                    ? 'w-9 h-9 rounded-md bg-success-container text-on-success-container flex items-center justify-center shrink-0'
                    : 'w-9 h-9 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0'
                }
              >
                <span
                  className={`material-symbols-outlined text-title-md ${
                    day.personalHabitDone ? 'icon-filled' : ''
                  }`}
                  aria-hidden="true"
                >
                  {day.personalHabitDone ? 'check_circle' : 'star'}
                </span>
              </div>
              <div>
                <div className="font-body text-title-md text-light-on-surface">
                  Your Choice Habit (10th Point Slot)
                </div>
                <div className="font-body text-body-md text-light-on-surface-variant">
                  Write your own habit name and mark done (+1 pt).
                </div>
              </div>
            </div>

            <button
              type="button"
              aria-pressed={day.personalHabitDone}
              onClick={onTogglePersonalHabit}
              className={
                day.personalHabitDone
                  ? 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-success text-on-success font-label text-label-md whitespace-nowrap cursor-pointer'
                  : 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container whitespace-nowrap cursor-pointer'
              }
            >
              <span>{day.personalHabitDone ? 'Done (+1 pt)' : 'Mark Done (+1 pt)'}</span>
            </button>
          </div>

          <input
            type="text"
            value={displayPersonalName}
            onChange={(e) => onSetPersonalHabitName(e.target.value)}
            placeholder={DEFAULT_PERSONAL_HABIT_PLACEHOLDER}
            aria-label="Your personal choice habit name"
            maxLength={60}
            className="w-full rounded-[8px] bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>

        {/* Extra Bonus Habits */}
        <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-3">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Extra Bonus Habits (+1 pt each)
          </span>

          {customHabits.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {customHabits.map((ch) => {
                const done = day.customDone.includes(ch.id);
                return (
                  <div
                    key={ch.id}
                    className={
                      done
                        ? 'inline-flex items-center rounded-full bg-success-container border border-success text-on-success-container font-label text-label-md'
                        : 'inline-flex items-center rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container'
                    }
                  >
                    <button
                      type="button"
                      aria-pressed={done}
                      onClick={() => onToggleCustomHabit(ch.id)}
                      className="inline-flex items-center gap-2 pl-3.5 pr-2 py-1.5 cursor-pointer"
                    >
                      <span
                        className={`material-symbols-outlined text-body-md ${done ? 'icon-filled' : ''}`}
                        aria-hidden="true"
                      >
                        {done ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                      <span>{ch.label} (+1 pt)</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${ch.label}`}
                      onClick={() => onRemoveCustomHabit(ch.id)}
                      className="pr-2.5 pl-1 py-1.5 opacity-60 hover:opacity-100 cursor-pointer"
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

          <form onSubmit={handleAddCustomSubmit} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={newHabitText}
              onChange={(e) => setNewHabitText(e.target.value)}
              placeholder="Add another bonus habit (e.g. 15m Meditation)"
              aria-label="Add extra bonus habit"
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
      </section>

      {/* Step 4: Honest Negative Marking */}
      <section
        aria-label="Negative marking check-in"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
      >
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-headline-md text-light-error" aria-hidden="true">
              warning
            </span>
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Negative Marking Check
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Select your non-study screen time tier and any self-control slip.
              </p>
            </div>
          </div>
          <span className="font-mono text-mono-md px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container tabular-nums shrink-0">
            {stats.penalty === 0
              ? '0 pts'
              : `-${stats.penalty} pt${stats.penalty === 1 ? '' : 's'}`}
          </span>
        </header>

        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-light-on-surface">
            Non-Study Screen Time ({day.screenHours}h logged)
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SCREEN_TIER_CARDS.map((tier) => {
              const active = activeTierIdx === tier.idx;
              const cls =
                active && tier.pen === 0
                  ? 'rounded-md p-3 border border-success bg-success-container text-on-success-container text-left transition-colors duration-state-change cursor-pointer'
                  : active
                    ? 'rounded-md p-3 border border-light-error bg-light-error-container text-light-on-error-container text-left transition-colors duration-state-change cursor-pointer'
                    : 'rounded-md p-3 border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-left hover:bg-light-surface-container transition-colors duration-state-change cursor-pointer';

              return (
                <button
                  key={tier.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSetScreenHours(tier.hours)}
                  className={cls}
                >
                  <div className="font-body text-title-md">{tier.label}</div>
                  <div className="font-mono text-mono-md tabular-nums">{tier.penText}</div>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          aria-pressed={day.slip}
          onClick={onToggleSelfControlSlip}
          className={
            day.slip
              ? 'bg-light-error-container border border-light-error rounded-md p-4 flex items-center justify-between gap-4 cursor-pointer text-left transition-colors duration-state-change ease-state-change'
              : 'bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex items-center justify-between gap-4 cursor-pointer text-left transition-colors duration-state-change ease-state-change hover:bg-light-surface-container'
          }
        >
          <div className="flex items-center gap-3">
            <span
              className={`material-symbols-outlined text-title-lg ${
                day.slip ? 'text-light-on-error-container' : 'text-light-on-surface-variant'
              }`}
              aria-hidden="true"
            >
              shield
            </span>
            <div>
              <h3 className="font-body text-title-md text-light-on-surface">
                Self-Control Slip (Masturbation)
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Honest -1 pt deduction if you slipped today.
              </p>
            </div>
          </div>
          <span
            className={
              day.slip
                ? 'font-mono text-mono-md px-3 py-1 rounded-full bg-light-error text-light-on-error tabular-nums shrink-0'
                : 'font-mono text-mono-md px-3 py-1 rounded-full bg-light-surface-container-highest text-light-on-surface-variant tabular-nums shrink-0'
            }
          >
            {day.slip ? '-1 pt' : '0 pts'}
          </span>
        </button>

        {/* Daily Reflection & Commit Footer */}
        <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="daily-reflection"
              className="font-label text-label-md text-light-on-surface-variant"
            >
              Quick reflection — Aaj kya sahi raha, kya sudharna hai?
            </label>
            <textarea
              id="daily-reflection"
              rows={2}
              value={day.reflectionNote}
              onChange={(e) => onSetDayNotes({ reflectionNote: e.target.value })}
              placeholder="Write a quick 1-line note for your future self..."
              maxLength={280}
              className="w-full rounded-[8px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-body text-body-md text-light-on-surface-variant" role="status">
              {statusMessage ?? `Ready to lock in ${formatShortDate(selectedDate)}'s check-in.`}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleClearForm}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Clear Form</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Save Daily Check-in</span>
              </button>
            </div>
          </footer>
        </div>
      </section>
    </main>
  );
}
