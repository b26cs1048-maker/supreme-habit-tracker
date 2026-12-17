import { useState, type FormEvent } from 'react';
import type { MonthlyPayoutRecord, UpiProvider } from '../types/habit';

interface UpiRewardsViewProps {
  monthlyPct: number;
  upiHandle: string;
  upiProvider: UpiProvider;
  upiVerifyLabel: string;
  payoutHistory: MonthlyPayoutRecord[];
  onSetMonthlyPct: (pct: number) => void;
  onUpdateUpiAccount: (upiHandle: string, provider: UpiProvider) => void;
  onClaimPayout: (pct: number, amount: number) => MonthlyPayoutRecord;
}

const PROVIDERS: { provider: UpiProvider; label: string; suffix: string }[] = [
  { provider: 'PhonePe', label: 'PhonePe', suffix: '@ybl' },
  { provider: 'Paytm', label: 'Paytm', suffix: '@paytm' },
  { provider: 'Other UPI', label: 'UPI ID', suffix: '@okicici' },
];

const SIM_PRESETS = [
  { pct: 45, label: 'Test 45% (₹0)' },
  { pct: 60, label: 'Test 60% (₹500)' },
  { pct: 80, label: 'Test 80% (₹1,000)' },
];

export function UpiRewardsView({
  monthlyPct,
  upiHandle,
  upiProvider,
  upiVerifyLabel,
  payoutHistory,
  onSetMonthlyPct,
  onUpdateUpiAccount,
  onClaimPayout,
}: UpiRewardsViewProps) {
  const [selectedProvider, setSelectedProvider] = useState<UpiProvider>(upiProvider);
  const [upiInput, setUpiInput] = useState(upiHandle);
  const [upiError, setUpiError] = useState<string | null>(null);
  const [claimedBanner, setClaimedBanner] = useState<string | null>(null);

  const pts = Math.round((monthlyPct / 100) * 300);
  const amount = monthlyPct >= 80 ? 1000 : monthlyPct >= 60 ? 500 : 0;

  let progressHeadline = `${monthlyPct}% — Keep Pushing for 60%`;
  let progressSub = `You've scored ${pts} / 300 points (10 pts/day). Need ${Math.max(0, 180 - pts)} more pts to unlock ₹500.`;
  let claimBtnLabel = 'Reach 60% to Unlock';

  if (monthlyPct >= 80) {
    progressHeadline = `${monthlyPct}% — 80% Max Reward Unlocked!`;
    progressSub = `You've scored ${pts} / 300 points (10 pts/day). Full ₹1,000 reward pool unlocked!`;
    claimBtnLabel = 'Claim ₹1,000 via UPI';
  } else if (monthlyPct >= 60) {
    progressHeadline = `${monthlyPct}% — 60% Reward Unlocked!`;
    progressSub = `You've scored ${pts} / 300 possible points (10 pts/day). Need ${Math.max(0, 240 - pts)} more pts for the 80% tier.`;
    claimBtnLabel = 'Claim ₹500 via UPI';
  }

  const handleProviderClick = (provider: UpiProvider, suffix: string) => {
    setSelectedProvider(provider);
    setUpiError(null);
    const handle = upiInput.split('@')[0] || 'aarav.study';
    setUpiInput(`${handle}${suffix}`);
  };

  const handleUpiSubmit = (e: FormEvent) => {
    e.preventDefault();
    const val = upiInput.trim();
    if (!val || !val.includes('@')) {
      setUpiError('Enter a valid UPI ID (e.g. name@ybl)');
      return;
    }
    setUpiError(null);
    setClaimedBanner(null);
    onUpdateUpiAccount(val, selectedProvider);
  };

  const handleClaimClick = () => {
    if (amount <= 0) return;
    onClaimPayout(monthlyPct, amount);
    setClaimedBanner(
      `Payout request for ₹${amount.toLocaleString('en-IN')} queued to ${upiHandle}!`
    );
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 flex flex-col gap-6">
      {/* Top Monthly Reward Progress Banner */}
      <section
        aria-label="Monthly reward progress"
        className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
      >
        <article className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col justify-between gap-5 h-full">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                December Consistency Score
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                {progressHeadline}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {progressSub}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono text-display-lg text-light-primary tabular-nums">
                {monthlyPct}%
              </div>
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                {pts} / 300 pts
              </span>
            </div>
          </div>

          {/* Progress Bar with 60% and 80% Milestones */}
          <div className="flex flex-col gap-2">
            <div className="relative w-full h-4 rounded-full bg-light-surface-container-highest overflow-hidden">
              <div
                className="h-full rounded-full bg-light-primary transition-all duration-surface-enter"
                style={{ width: `${monthlyPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between font-label text-label-md text-light-on-surface-variant tabular-nums gap-2">
              <span>0%</span>
              <span className="text-success font-bold">60% Target (₹500)</span>
              <span className="text-light-primary font-bold">80% Target (₹1,000)</span>
              <span>100%</span>
            </div>
          </div>
        </article>

        {/* Unlocked Payout Card */}
        <article className="lg:col-span-4 bg-light-surface-container-low rounded-md p-6 flex flex-col justify-between gap-4 h-full">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              Unlocked Payout
            </h3>
            <span
              className="material-symbols-outlined icon-filled text-headline-md text-success"
              aria-hidden="true"
            >
              account_balance_wallet
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <div
              className={`font-mono text-display-lg tabular-nums ${
                amount > 0 ? 'text-success' : 'text-light-on-surface-variant'
              }`}
            >
              ₹{amount.toLocaleString('en-IN')}
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant" role="status">
              {claimedBanner ? (
                claimedBanner
              ) : (
                <>
                  Ready to claim to{' '}
                  <span className="font-mono text-light-on-surface">{upiHandle}</span> on Dec 31
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            disabled={amount <= 0}
            onClick={handleClaimClick}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>{claimBtnLabel}</span>
          </button>
        </article>
      </section>

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (7 cols): Reward Tiers + Score Simulator */}
        <section aria-label="Reward tiers and simulator" className="lg:col-span-7 flex flex-col gap-6">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Monthly Reward Tiers
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Fixed payouts funded from your monthly pocket-money / accountability pool (₹1,000).
                </p>
              </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Tier 1: 60% */}
              <div
                className={
                  monthlyPct >= 60
                    ? 'rounded-md p-5 border border-success bg-light-surface-container-lowest flex flex-col justify-between gap-4'
                    : 'rounded-md p-5 border border-light-outline-variant bg-light-surface-container-low flex flex-col justify-between gap-4'
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={
                        monthlyPct >= 60
                          ? 'font-label text-label-md text-on-success-container bg-success-container px-2.5 py-1 rounded-full'
                          : 'font-label text-label-md text-light-on-surface-variant bg-light-surface-container-highest px-2.5 py-1 rounded-full'
                      }
                    >
                      {monthlyPct >= 60 ? 'Unlocked' : `${60 - monthlyPct}% away`}
                    </span>
                    <h3 className="font-headline text-title-lg text-light-on-surface mt-3">
                      60% Consistency
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      180+ / 300 pts in December
                    </p>
                  </div>
                  <span className="font-mono text-headline-lg text-success tabular-nums shrink-0">
                    ₹500
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Solid baseline: covers 4h+ study most days with controlled screen time.
                </p>
              </div>

              {/* Tier 2: 80% */}
              <div
                className={
                  monthlyPct >= 80
                    ? 'rounded-md p-5 border border-success bg-light-surface-container-lowest flex flex-col justify-between gap-4'
                    : 'rounded-md p-5 border border-light-outline-variant bg-light-surface-container-low flex flex-col justify-between gap-4'
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={
                        monthlyPct >= 80
                          ? 'font-label text-label-md text-on-success-container bg-success-container px-2.5 py-1 rounded-full'
                          : 'font-label text-label-md text-light-on-surface-variant bg-light-surface-container-highest px-2.5 py-1 rounded-full'
                      }
                    >
                      {monthlyPct >= 80 ? 'Unlocked' : `${80 - monthlyPct}% away`}
                    </span>
                    <h3 className="font-headline text-title-lg text-light-on-surface mt-3">
                      80% Consistency
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      240+ / 300 pts in December
                    </p>
                  </div>
                  <span className="font-mono text-headline-lg text-light-primary tabular-nums shrink-0">
                    ₹1,000
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Full reward pool unlocked! Top discipline across study, gym, and sleep.
                </p>
              </div>
            </div>

            {/* Interactive Score Simulator */}
            <div className="bg-light-surface-container-low rounded-md p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="sim-pct-slider"
                  className="font-label text-label-lg text-light-on-surface"
                >
                  Simulate Monthly Score
                </label>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {monthlyPct}% (₹{amount.toLocaleString('en-IN')} payout)
                </span>
              </div>
              <input
                type="range"
                id="sim-pct-slider"
                min={20}
                max={100}
                value={monthlyPct}
                onChange={(e) => {
                  setClaimedBanner(null);
                  onSetMonthlyPct(parseInt(e.target.value, 10));
                }}
                className="w-full accent-light-primary cursor-pointer"
              />
              <div className="flex flex-wrap items-center gap-2">
                {SIM_PRESETS.map((preset) => (
                  <button
                    key={preset.pct}
                    type="button"
                    onClick={() => {
                      setClaimedBanner(null);
                      onSetMonthlyPct(preset.pct);
                    }}
                    className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </article>
        </section>

        {/* RIGHT COLUMN (5 cols): Connect UPI + Payout History */}
        <aside aria-label="UPI connection and payout history" className="lg:col-span-5 flex flex-col gap-6">
          {/* Connect UPI Card */}
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
            <header>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Connect UPI Account
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Choose PhonePe, Paytm, or enter any verified UPI ID.
              </p>
            </header>

            {/* Provider Selector Chips */}
            <div className="grid grid-cols-3 gap-2">
              {PROVIDERS.map((p) => {
                const active = selectedProvider === p.provider;
                return (
                  <button
                    key={p.provider}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleProviderClick(p.provider, p.suffix)}
                    className={
                      active
                        ? 'px-3 py-2.5 rounded-md border border-light-primary bg-light-surface-variant text-light-on-surface-variant font-label text-label-lg text-center transition-colors duration-state-change cursor-pointer'
                        : 'px-3 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-lg text-center transition-colors duration-state-change hover:bg-light-surface-container cursor-pointer'
                    }
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleUpiSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="upi-id-input"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  Your UPI ID
                </label>
                <input
                  type="text"
                  id="upi-id-input"
                  value={upiInput}
                  onChange={(e) => setUpiInput(e.target.value)}
                  placeholder="yourname@ybl or yourname@paytm"
                  className="w-full rounded-[8px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  className={`font-body text-body-md ${
                    upiError ? 'text-light-error' : 'text-on-success-container'
                  }`}
                  role="status"
                >
                  {upiError ?? upiVerifyLabel}
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[8px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container-low whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Update &amp; Verify</span>
                </button>
              </div>
            </form>
          </article>

          {/* Past Monthly Payouts */}
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Past Monthly Payouts
              </h2>
              <span className="font-label text-label-md text-light-on-surface-variant">
                Auto-settled
              </span>
            </header>

            <div className="flex flex-col gap-3">
              {payoutHistory.map((item) => (
                <div
                  key={item.id}
                  className="bg-light-surface-container-low rounded-md p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-body text-title-md text-light-on-surface">
                      {item.monthLabel} • {item.pct}%
                    </div>
                    <div className="font-body text-body-md text-light-on-surface-variant truncate">
                      {item.status === 'queued' ? 'Queued to' : 'Sent to'} {item.upiHandle}
                    </div>
                  </div>
                  <span
                    className={
                      item.status === 'queued'
                        ? 'font-mono text-mono-md px-3 py-1 rounded-full bg-warning-container text-on-warning-container tabular-nums shrink-0'
                        : 'font-mono text-mono-md px-3 py-1 rounded-full bg-success-container text-on-success-container tabular-nums shrink-0'
                    }
                  >
                    +₹{item.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </article>
        </aside>
      </div>
    </main>
  );
}
