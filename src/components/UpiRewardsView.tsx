import { useState, type FormEvent } from 'react';
import type { MonthConsistencySummary } from '../data/initialData';
import type { MonthlyPayoutRecord, UpiProvider } from '../types/habit';

interface UpiRewardsViewProps {
  monthSummary: MonthConsistencySummary;
  upiHandle: string;
  upiProvider: UpiProvider;
  upiVerified: boolean;
  payoutHistory: MonthlyPayoutRecord[];
  onUpdateUpiAccount: (upiHandle: string, provider: UpiProvider) => void;
  onClaimPayout: (
    monthKey: string,
    monthLabel: string,
    pct: number,
    amount: number
  ) => MonthlyPayoutRecord;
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
  monthSummary,
  upiHandle,
  upiProvider,
  upiVerified,
  payoutHistory,
  onUpdateUpiAccount,
  onClaimPayout,
}: UpiRewardsViewProps) {
  const [simPct, setSimPct] = useState<number | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<UpiProvider>(upiProvider);
  const [upiInput, setUpiInput] = useState(upiHandle);
  const [upiError, setUpiError] = useState<string | null>(null);
  const [claimedBanner, setClaimedBanner] = useState<string | null>(null);

  const isSimulating = simPct !== null;
  const activePct = isSimulating ? simPct : monthSummary.pct;
  const maxPts = monthSummary.maxMonthPts;
  const activePts = isSimulating
    ? Math.round((simPct / 100) * maxPts)
    : monthSummary.earnedMonthPts;

  const tier60Pts = Math.ceil(maxPts * 0.6);
  const tier80Pts = Math.ceil(maxPts * 0.8);
  const amount = activePct >= 80 ? 1000 : activePct >= 60 ? 500 : 0;

  let progressHeadline = `${activePct}% — Keep Pushing for 60%`;
  let progressSub = `You've scored ${activePts} / ${maxPts} points (10 pts/day). Need ${Math.max(0, Math.round(tier60Pts - activePts))} more pts to unlock ₹500.`;
  let claimBtnLabel = 'Reach 60% to Unlock';

  if (activePct >= 80) {
    progressHeadline = `${activePct}% — 80% Max Reward Unlocked!`;
    progressSub = `You've scored ${activePts} / ${maxPts} points (10 pts/day). Full ₹1,000 reward pool unlocked!`;
    claimBtnLabel = upiHandle ? 'Claim ₹1,000 via UPI' : 'Connect UPI to Claim';
  } else if (activePct >= 60) {
    progressHeadline = `${activePct}% — 60% Reward Unlocked!`;
    progressSub = `You've scored ${activePts} / ${maxPts} points (10 pts/day). Need ${Math.max(0, Math.round(tier80Pts - activePts))} more pts for the 80% tier.`;
    claimBtnLabel = upiHandle ? 'Claim ₹500 via UPI' : 'Connect UPI to Claim';
  }

  const handleProviderClick = (provider: UpiProvider, suffix: string) => {
    setSelectedProvider(provider);
    setUpiError(null);
    const handle = upiInput.split('@')[0];
    if (handle) {
      setUpiInput(`${handle}${suffix}`);
    }
  };

  const handleUpiSubmit = (e: FormEvent) => {
    e.preventDefault();
    const val = upiInput.trim();
    if (!val || !val.includes('@') || val.startsWith('@') || val.endsWith('@')) {
      setUpiError('Enter a valid UPI ID (e.g. yourname@ybl)');
      return;
    }
    setUpiError(null);
    setClaimedBanner(null);
    onUpdateUpiAccount(val, selectedProvider);
  };

  const handleClaimClick = () => {
    if (amount <= 0) return;
    if (!upiHandle) {
      setUpiError('Connect your UPI ID first before claiming.');
      return;
    }
    onClaimPayout(monthSummary.monthKey, monthSummary.monthLabel, activePct, amount);
    setClaimedBanner(
      `Self-reward payout of ₹${amount.toLocaleString('en-IN')} logged for ${upiHandle}!`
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
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  {monthSummary.monthName} Consistency Score
                </span>
                {isSimulating ? (
                  <span className="px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                    Simulator Preview
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                    Live from Dashboard
                  </span>
                )}
              </div>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                {progressHeadline}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {progressSub}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono text-display-lg text-light-primary tabular-nums">
                {activePct}%
              </div>
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                {activePts} / {maxPts} pts
              </span>
            </div>
          </div>

          {/* Progress Bar with 60% and 80% Milestones */}
          <div className="flex flex-col gap-2">
            <div className="relative w-full h-4 rounded-full bg-light-surface-container-highest overflow-hidden">
              <div
                className="h-full rounded-full bg-light-primary transition-all duration-surface-enter"
                style={{ width: `${activePct}%` }}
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
              ) : upiHandle ? (
                <>
                  Ready for <span className="font-mono text-light-on-surface">{upiHandle}</span> at month end
                </>
              ) : (
                'Connect your UPI ID below to track self-reward payouts.'
              )}
            </p>
          </div>

          <button
            type="button"
            disabled={amount <= 0 || !upiHandle}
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
                  activePct >= 60
                    ? 'rounded-md p-5 border border-success bg-light-surface-container-lowest flex flex-col justify-between gap-4'
                    : 'rounded-md p-5 border border-light-outline-variant bg-light-surface-container-low flex flex-col justify-between gap-4'
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={
                        activePct >= 60
                          ? 'font-label text-label-md text-on-success-container bg-success-container px-2.5 py-1 rounded-full'
                          : 'font-label text-label-md text-light-on-surface-variant bg-light-surface-container-highest px-2.5 py-1 rounded-full'
                      }
                    >
                      {activePct >= 60 ? 'Unlocked' : `${60 - activePct}% away`}
                    </span>
                    <h3 className="font-headline text-title-lg text-light-on-surface mt-3">
                      60% Consistency
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {tier60Pts}+ / {maxPts} pts in {monthSummary.monthName}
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
                  activePct >= 80
                    ? 'rounded-md p-5 border border-success bg-light-surface-container-lowest flex flex-col justify-between gap-4'
                    : 'rounded-md p-5 border border-light-outline-variant bg-light-surface-container-low flex flex-col justify-between gap-4'
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={
                        activePct >= 80
                          ? 'font-label text-label-md text-on-success-container bg-success-container px-2.5 py-1 rounded-full'
                          : 'font-label text-label-md text-light-on-surface-variant bg-light-surface-container-highest px-2.5 py-1 rounded-full'
                      }
                    >
                      {activePct >= 80 ? 'Unlocked' : `${80 - activePct}% away`}
                    </span>
                    <h3 className="font-headline text-title-lg text-light-on-surface mt-3">
                      80% Consistency
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {tier80Pts}+ / {maxPts} pts in {monthSummary.monthName}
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
                  {activePct}% (₹{amount.toLocaleString('en-IN')} payout)
                </span>
              </div>
              <input
                type="range"
                id="sim-pct-slider"
                min={0}
                max={100}
                value={activePct}
                onChange={(e) => {
                  setClaimedBanner(null);
                  setSimPct(parseInt(e.target.value, 10));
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
                      setSimPct(preset.pct);
                    }}
                    className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
                {isSimulating && (
                  <button
                    type="button"
                    onClick={() => {
                      setClaimedBanner(null);
                      setSimPct(null);
                    }}
                    className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-state-change cursor-pointer ml-auto"
                  >
                    Reset to Live ({monthSummary.pct}%)
                  </button>
                )}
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
                Choose PhonePe, Paytm, or enter your own UPI ID for self-reward tracking.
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
                    upiError
                      ? 'text-light-error'
                      : upiVerified && upiHandle
                        ? 'text-on-success-container'
                        : 'text-light-on-surface-variant'
                  }`}
                  role="status"
                >
                  {upiError
                    ? upiError
                    : upiVerified && upiHandle
                      ? `Saved: ${upiHandle} (${upiProvider})`
                      : 'No UPI ID saved yet.'}
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[8px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container-low whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Save UPI ID</span>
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
                Self-reward log
              </span>
            </header>

            {payoutHistory.length === 0 ? (
              <div className="bg-light-surface-container-low rounded-md p-5 text-center flex flex-col items-center gap-1.5">
                <span className="material-symbols-outlined text-headline-md text-light-on-surface-variant">
                  savings
                </span>
                <p className="font-body text-title-md text-light-on-surface">
                  No payouts claimed yet
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Hit 60% or 80% monthly consistency to unlock and log your first reward.
                </p>
              </div>
            ) : (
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
                        Logged for {item.upiHandle} · {item.claimedAt}
                      </div>
                    </div>
                    <span className="font-mono text-mono-md px-3 py-1 rounded-full bg-success-container text-on-success-container tabular-nums shrink-0">
                      +₹{item.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </article>
        </aside>
      </div>
    </main>
  );
}
