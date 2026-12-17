import React, { useState } from 'react';
import { Users } from 'lucide-react';
import { LEAD_TRADERS } from '../data/catalog';
import { LeadTrader, PlatformState } from '../types/platform';
import { formatCurrency } from '../utils/tradingEngine';

interface CopyTradingViewProps {
  state: PlatformState;
  onStartCopy: (trader: LeadTrader, amount: number) => string | null;
}

export const CopyTradingView: React.FC<CopyTradingViewProps> = ({ state, onStartCopy }) => {
  const [tab, setTab] = useState<'discover' | 'active'>('discover');
  const [selectedTrader, setSelectedTrader] = useState<LeadTrader | null>(null);
  const [amountInput, setAmountInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrader) return;
    const err = onStartCopy(selectedTrader, Number(amountInput));
    if (err) {
      setError(err);
      return;
    }
    setSelectedTrader(null);
    setError(null);
    setTab('active');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#121826] p-1">
          <button
            type="button"
            onClick={() => setTab('discover')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === 'discover' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Lead Traders ({LEAD_TRADERS.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === 'active' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            My Copy Trades ({state.copyPositions.length})
          </button>
        </div>

        <div className="text-xs text-slate-400">
          Available Wallet:{' '}
          <strong className="font-mono text-white tabular-nums">
            {formatCurrency(state.walletBalance)}
          </strong>
        </div>
      </div>

      {tab === 'discover' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {LEAD_TRADERS.map((trader) => (
            <article
              key={trader.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#121826] p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-600/15 text-blue-400 font-semibold border border-blue-500/20 shrink-0">
                      {trader.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{trader.name}</h3>
                      <p className="text-xs text-slate-400">
                        {trader.handle} · {trader.strategy}
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <p className="text-base font-bold text-emerald-400">+{trader.return30d}%</p>
                    <p className="text-[11px] text-slate-400">30D Return</p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-800 pt-4 text-xs">
                  <div>
                    <span className="text-slate-500">Win Rate</span>
                    <p className="mt-0.5 font-mono font-semibold text-white tabular-nums">
                      {trader.winRate}%
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Max Drawdown</span>
                    <p className="mt-0.5 font-mono font-semibold text-slate-200 tabular-nums">
                      {trader.maxDrawdown}%
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Min Copy</span>
                    <p className="mt-0.5 font-mono font-semibold text-white tabular-nums">
                      {formatCurrency(trader.minCopyAmount)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                  <span>Pairs: {trader.pairs.join(', ')}</span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {trader.followers.toLocaleString()} copiers
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedTrader(trader);
                  setAmountInput(String(trader.minCopyAmount));
                  setError(null);
                }}
                className="mt-5 w-full rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Copy Trader
              </button>
            </article>
          ))}
        </div>
      ) : (
        <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
          <h3 className="text-base font-semibold text-white">Active Copy Allocations</h3>
          <p className="mb-4 text-xs text-slate-400">
            Mirrored strategies synced automatically with your wallet
          </p>

          {state.copyPositions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-800 py-10 text-center">
              <p className="text-sm text-slate-300">No active copy trades yet.</p>
              <button
                type="button"
                onClick={() => setTab('discover')}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                Find Lead Traders
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-2.5 pr-4">Lead Trader</th>
                    <th className="pb-2.5 pr-4">Started</th>
                    <th className="pb-2.5 pr-4 text-right">Allocated Capital</th>
                    <th className="pb-2.5 pr-4 text-right">PnL</th>
                    <th className="pb-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {state.copyPositions.map((pos) => (
                    <tr key={pos.id}>
                      <td className="py-3 pr-4 font-semibold text-white">{pos.traderName}</td>
                      <td className="py-3 pr-4 font-mono text-slate-400">{pos.startedAt}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-200">
                        {formatCurrency(pos.allocatedCapital)}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-emerald-400">
                        {formatCurrency(pos.currentProfit, true)}
                      </td>
                      <td className="py-3 text-right text-emerald-400">{pos.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {selectedTrader && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="copy-trader-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#121826] p-6 shadow-2xl">
            <h3 id="copy-trader-title" className="text-lg font-semibold text-white">
              Copy {selectedTrader.name}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {selectedTrader.strategy} · {selectedTrader.profitSharePercent}% profit share · Min{' '}
              {formatCurrency(selectedTrader.minCopyAmount)}
            </p>

            <form onSubmit={handleConfirm} className="mt-5 space-y-4">
              <div>
                <label htmlFor="copy-amount-input" className="block text-xs font-medium text-slate-300">
                  Allocation Amount (Available: {formatCurrency(state.walletBalance)})
                </label>
                <input
                  id="copy-amount-input"
                  type="number"
                  min={selectedTrader.minCopyAmount}
                  step="any"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedTrader(null)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
                >
                  Start Copy Trading
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
