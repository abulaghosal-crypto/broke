import React, { useState } from 'react';
import { INVESTMENT_PLANS, SECTORS_CATALOG } from '../data/catalog';
import { InvestmentPlan, PlatformState, SectorId } from '../types/platform';
import { formatCurrency } from '../utils/tradingEngine';

interface SectorsViewProps {
  state: PlatformState;
  onSubscribePlan: (plan: InvestmentPlan, amount: number) => string | null;
  onNavigateMarketplace: () => void;
}

export const SectorsView: React.FC<SectorsViewProps> = ({
  state,
  onSubscribePlan,
  onNavigateMarketplace,
}) => {
  const [selectedSectorId, setSelectedSectorId] = useState<SectorId>('real-estate');
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [amountInput, setAmountInput] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const sector = SECTORS_CATALOG.find((s) => s.id === selectedSectorId) ?? SECTORS_CATALOG[0];
  const recommendedPlans = INVESTMENT_PLANS.filter((p) => p.sectorId === sector.id);

  const handleConfirmInvest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    const err = onSubscribePlan(selectedPlan, Number(amountInput));
    if (err) {
      setModalError(err);
      return;
    }
    setSuccessNotice(`Subscribed to ${selectedPlan.name} (${formatCurrency(Number(amountInput))}).`);
    setSelectedPlan(null);
    setModalError(null);
  };

  return (
    <div className="space-y-6">
      {/* Horizontal Sector Selector */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#121826] p-2">
        {SECTORS_CATALOG.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setSelectedSectorId(item.id);
              setSuccessNotice(null);
            }}
            className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedSectorId === item.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>

      {successNotice && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          {successNotice}
        </div>
      )}

      {/* Sector Overview Card */}
      <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs text-slate-400">
              {sector.riskProfile} · Risk: {sector.riskLevel} · Volatility: {sector.volatility} · Goal:{' '}
              {sector.goal}
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-white">{sector.name}</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">{sector.summary}</p>
          </div>
          <button
            type="button"
            onClick={onNavigateMarketplace}
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0 self-start"
          >
            Explore All Plans
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-800 pt-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-400">Sector Volume</p>
            <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
              {formatCurrency(sector.totalVolume)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Earnings Distributed</p>
            <p className="mt-1 font-mono text-xl font-bold text-emerald-400 tabular-nums">
              {formatCurrency(sector.earningsPaid, true)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Active Investors</p>
            <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
              {sector.activeInvestors}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sector Education & Breakdown */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
            <h3 className="text-sm font-semibold text-white">01. How It Works</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {sector.howItWorks.map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-800 font-mono text-xs font-semibold text-blue-400 shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-xs leading-relaxed text-slate-300">{step}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
            <h3 className="text-sm font-semibold text-white">02. Source of Returns</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {sector.sourcesOfReturn.map((src) => (
                <div
                  key={src.title}
                  className="rounded-lg border border-slate-800 bg-slate-900/50 p-3.5"
                >
                  <p className="text-xs font-semibold text-white">{src.title}</p>
                  <p className="mt-1 text-xs text-slate-400">{src.detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
            <h3 className="text-sm font-semibold text-white">03. Investor Fit</h3>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-200">Why Invest</p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-400">
                  {sector.whyInvest.map((w) => (
                    <li key={w}>· {w}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <p className="font-semibold text-emerald-400">Ideal For</p>
                  <p className="mt-1 text-slate-300">{sector.idealFor}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-400">Not Designed For</p>
                  <p className="mt-1 text-slate-400">{sector.notFor}</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Recommended Plans Sidebar */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              Recommended {sector.name} Plans
            </h3>
            <span className="font-mono text-xs text-slate-400">
              {recommendedPlans.length} available
            </span>
          </div>

          {recommendedPlans.map((plan) => (
            <article
              key={plan.id}
              className="rounded-xl border border-slate-800 bg-[#121826] p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-400">{plan.risk}</p>
                  <h4 className="mt-0.5 text-sm font-semibold text-white">{plan.name}</h4>
                </div>
                <span className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
                  {plan.roiPercent.toFixed(2)}% ROI
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800 pt-3 text-xs">
                <div>
                  <span className="text-slate-500">Term</span>
                  <p className="mt-0.5 font-medium text-slate-200">{plan.termLabel}</p>
                </div>
                <div>
                  <span className="text-slate-500">Payout</span>
                  <p className="mt-0.5 font-medium text-slate-200">{plan.payoutCadence}</p>
                </div>
                <div>
                  <span className="text-slate-500">Min</span>
                  <p className="mt-0.5 font-mono font-semibold text-white tabular-nums">
                    {formatCurrency(plan.minAmount)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedPlan(plan);
                  setAmountInput(String(plan.minAmount));
                  setModalError(null);
                }}
                className="mt-4 w-full rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Invest Now
              </button>
            </article>
          ))}
        </div>
      </div>

      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sector-invest-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#121826] p-6 shadow-2xl">
            <h3 id="sector-invest-title" className="text-lg font-semibold text-white">
              Invest in {selectedPlan.name}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {selectedPlan.roiPercent}% ROI · {selectedPlan.termLabel} · Min{' '}
              {formatCurrency(selectedPlan.minAmount)}
            </p>
            <form onSubmit={handleConfirmInvest} className="mt-5 space-y-4">
              <div>
                <label htmlFor="sector-invest-amount" className="block text-xs font-medium text-slate-300">
                  Allocation Amount (Available: {formatCurrency(state.walletBalance)})
                </label>
                <input
                  id="sector-invest-amount"
                  type="number"
                  min={selectedPlan.minAmount}
                  step="any"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              {modalError && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {modalError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
                >
                  Confirm Investment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
