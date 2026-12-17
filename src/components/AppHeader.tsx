import type { NavTab } from '../types/habit';

interface AppHeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  streakDays: number;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'checkin', label: 'Daily Check-in' },
  { id: 'rewards', label: 'UPI Rewards' },
];

export function AppHeader({ activeTab, onSelectTab, streakDays }: AppHeaderProps) {
  return (
    <header className="bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
        >
          <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined icon-filled text-headline-md" aria-hidden="true">
              bolt
            </span>
          </div>
          <div>
            <h1 className="font-headline text-title-lg text-light-on-surface leading-tight">
              Sankalp
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Student Habit &amp; Point Tracker
            </p>
          </div>
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center gap-2 bg-light-surface-container-low p-1 rounded-md border border-light-outline-variant"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={
                  isActive
                    ? 'px-4 py-1.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer'
                    : 'px-4 py-1.5 rounded-[8px] text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container hover:text-light-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer'
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success-container text-on-success-container font-label text-label-md whitespace-nowrap shrink-0">
            <span className="material-symbols-outlined icon-filled text-body-md" aria-hidden="true">
              local_fire_department
            </span>
            <span className="tabular-nums">{streakDays}-Day Streak</span>
          </span>
        </div>
      </div>
    </header>
  );
}
