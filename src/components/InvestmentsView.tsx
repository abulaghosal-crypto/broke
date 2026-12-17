import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { INVESTMENT_PLANS } from '../data/catalog';
import { InvestmentPlan, PlatformState, RiskLevel } from '../types/platform';
import { formatCurrency } from '../utils/tradingEngine';

interface InvestmentsViewProps {
  state: PlatformState;
  onSubscribePlan: (plan: InvestmentPlan, amount: number) => string | null;
}

export const InvestmentsView: React.FC<InvestmentsViewProps> = ({ state, onSubscribePlan }) => {
  const [subTab, setSubTab] = useState<'marketplace' | 'portfolio' | 'earnings'>('marketplace');
  const [riskFilter, setRiskFilter] = useState<'ALL' | RiskLevel>('ALL');
  const [search, setSearch] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [amountInput, setAmountInput] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);

  const filteredPlans = INVESTMENT_PLANS.filter((plan) => {
    if (riskFilter !== 'ALL' && plan.risk !== riskFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      plan.name.toLowerCase().includes(q) ||
      plan.sectorName.toLowerCase().includes(q) ||
      plan.description.toLowerCase().includes(q)
    );
  });

  const activeCapital = state.activeInvestments.reduce((s, i) => s + i.investedAmount, 0);
  const totalEarned = state.activeInvestments.reduce((s, i) => s + i.earnedSoFar, 0);

  const handleConfirmInvest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    const err = onSubscribePlan(selectedPlan, Number(amountInput));
    if (err) {
      setModalError(err);
      return;
    }
    setSelectedPlan(null);
    setModalError(null);
    setSubTab('portfolio');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#121826] p-1">
          {[
            { id: 'marketplace' as const, label: `Investment Plans (${INVESTMENT_PLANS.length})` },
            { id: 'portfolio' as const, label: `My Portfolio (${state.activeInvestments.length})` },
            { id: 'earnings' as const, label: 'Earnings' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                subTab === tab.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400">
          Available Wallet:{' '}
          <strong className="font-mono text-white tabular-nums">
            {formatCurrency(state.walletBalance)}
          </strong>
        </div>
      </div>

      {subTab === 'marketplace' && (
        <div className="space-y-5">
          {/* Clean Filter Bar */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#121826] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'Conservative', 'Balanced', 'Growth'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRiskFilter(r)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    riskFilter === r
                      ? 'bg-slate-800 text-white border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {r === 'ALL' ? 'All Profiles' : r}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search plans or sectors..."
                aria-label="Search investment plans"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredPlans.map((plan) => (
              <article
                key={plan.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#121826] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-400">
                        {plan.sectorName} · {plan.risk}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-white">{plan.name}</h3>
                    </div>
                    <span className="font-mono text-sm font-bold text-emerald-400 tabular-nums whitespace-nowrap">
                      {plan.roiPercent.toFixed(2)}% ROI
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                    {plan.description}
                  </p>

                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800 pt-3.5 text-xs">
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
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlan(plan);
                    setAmountInput(String(plan.minAmount));
                    setModalError(null);
                  }}
                  className="mt-5 w-full rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Invest Now
                </button>
              </article>
            ))}
          </div>
        </div>
      )}

      {subTab === 'portfolio' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#121826] p-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-400">Active Capital</p>
              <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                {formatCurrency(activeCapital)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Total Returns</p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                {formatCurrency(totalEarned, true)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Active Plans</p>
              <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                {state.activeInvestments.length}
              </p>
            </div>
          </div>

          <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
            <h3 className="mb-4 text-base font-semibold text-white">Active Managed Investments</h3>
            {state.activeInvestments.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-800 py-10 text-center">
                <p className="text-sm text-slate-300">No active managed investments found.</p>
                <button
                  type="button"
                  onClick={() => setSubTab('marketplace')}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
                >
                  Explore Investment Plans
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-2.5 pr-4">Plan</th>
                      <th className="pb-2.5 pr-4">Sector</th>
                      <th className="pb-2.5 pr-4 text-right">Invested</th>
                      <th className="pb-2.5 pr-4 text-right">ROI</th>
                      <th className="pb-2.5 pr-4">Payout</th>
                      <th className="pb-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {state.activeInvestments.map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-3 pr-4 font-semibold text-white">{inv.planName}</td>
                        <td className="py-3 pr-4 text-slate-400">{inv.sectorName}</td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-white">
                          {formatCurrency(inv.investedAmount)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-emerald-400">
                          {inv.roiPercent}%
                        </td>
                        <td className="py-3 pr-4 text-slate-300">{inv.nextPayout}</td>
                        <td className="py-3 text-right text-emerald-400">{inv.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {subTab === 'earnings' && (
        <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
          <div className="grid grid-cols-2 gap-4 border-b border-slate-800 pb-5 sm:grid-cols-4">
            <div>
              <p className="text-xs text-slate-400">Earned Today</p>
              <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">$0.00</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Last 7 Days</p>
              <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">$0.00</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Last 30 Days</p>
              <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                {formatCurrency(totalEarned)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Active Plans</p>
              <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                {state.activeInvestments.length}
              </p>
            </div>
          </div>

          <div className="py-10 text-center">
            <p className="text-sm text-slate-300">
              {state.activeInvestments.length === 0
                ? 'Start a managed investment plan to begin receiving scheduled yield distributions.'
                : 'Your active investment plans are accruing scheduled returns.'}
            </p>
            <button
              type="button"
              onClick={() => setSubTab('marketplace')}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
            >
              Browse Marketplace
            </button>
          </div>
        </section>
      )}

      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invest-plan-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#121826] p-6 shadow-2xl">
            <h3 id="invest-plan-title" className="text-lg font-semibold text-white">
              Invest in {selectedPlan.name}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {selectedPlan.sectorName} · {selectedPlan.roiPercent}% ROI · {selectedPlan.termLabel} · Min{' '}
              {formatCurrency(selectedPlan.minAmount)}
            </p>

            <form onSubmit={handleConfirmInvest} className="mt-5 space-y-4">
              <div>
                <label htmlFor="invest-amount-input" className="block text-xs font-medium text-slate-300">
                  Investment Amount (Available: {formatCurrency(state.walletBalance)})
                </label>
                <input
                  id="invest-amount-input"
                  type="number"
                  min={selectedPlan.minAmount}
                  step="any"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Projected Return ({selectedPlan.roiPercent}%)</span>
                  <span className="font-mono text-emerald-400 tabular-nums">
                    {formatCurrency(((Number(amountInput) || 0) * selectedPlan.roiPercent) / 100, true)}
                  </span>
                </div>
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
