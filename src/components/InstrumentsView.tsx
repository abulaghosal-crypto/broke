import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { CAPITAL_INSTRUMENTS } from '../data/catalog';
import { CapitalInstrument, PlatformState } from '../types/platform';
import { formatCurrency } from '../utils/tradingEngine';

interface InstrumentsViewProps {
  state: PlatformState;
  onBuyInstrument: (instrument: CapitalInstrument, amountUsd: number) => string | null;
}

export const InstrumentsView: React.FC<InstrumentsViewProps> = ({ state, onBuyInstrument }) => {
  const [category, setCategory] = useState<'ALL' | 'Stocks' | 'Bonds' | 'ETFs'>('ALL');
  const [viewTab, setViewTab] = useState<'market' | 'holdings'>('market');
  const [search, setSearch] = useState('');
  const [selectedInstrument, setSelectedInstrument] = useState<CapitalInstrument | null>(null);
  const [orderAmount, setOrderAmount] = useState('100');
  const [error, setError] = useState<string | null>(null);

  const filtered = CAPITAL_INSTRUMENTS.filter((item) => {
    if (category !== 'ALL' && item.category !== category) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.symbol.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  });

  const aum = state.instrumentHoldings.reduce((s, h) => s + h.shares * h.currentPrice, 0);

  const handleConfirmBuy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInstrument) return;
    const err = onBuyInstrument(selectedInstrument, Number(orderAmount));
    if (err) {
      setError(err);
      return;
    }
    setSelectedInstrument(null);
    setError(null);
    setViewTab('holdings');
  };

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <section className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#121826] p-6 sm:grid-cols-4">
        <div>
          <p className="text-xs text-slate-400">Capital Instruments AUM</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
            {formatCurrency(aum)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Active Holdings</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
            {state.instrumentHoldings.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Asset Classes</p>
          <p className="mt-1 text-sm font-medium text-slate-200">Stocks · Bonds · ETFs</p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Available Wallet</p>
          <p className="mt-1 font-mono text-xl font-semibold text-emerald-400 tabular-nums">
            {formatCurrency(state.walletBalance)}
          </p>
        </div>
      </section>

      {/* Tabs & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#121826] p-1">
            <button
              type="button"
              onClick={() => setViewTab('market')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                viewTab === 'market' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Market Desk
            </button>
            <button
              type="button"
              onClick={() => setViewTab('holdings')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                viewTab === 'holdings' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              My Allocations ({state.instrumentHoldings.length})
            </button>
          </div>

          {viewTab === 'market' && (
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#121826] p-1">
              {(['ALL', 'Stocks', 'Bonds', 'ETFs'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    category === cat ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cat === 'ALL' ? 'All' : cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {viewTab === 'market' && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticker or fund..."
              aria-label="Search capital instruments"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
        )}
      </div>

      {viewTab === 'market' ? (
        <section className="rounded-xl border border-slate-800 bg-[#121826] p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2.5 pr-4">Instrument</th>
                  <th className="pb-2.5 pr-4">Type</th>
                  <th className="pb-2.5 pr-4">Yield / Rating</th>
                  <th className="pb-2.5 pr-4 text-right">Price</th>
                  <th className="pb-2.5 pr-4 text-right">24h</th>
                  <th className="pb-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30">
                    <td className="py-3.5 pr-4">
                      <div className="font-semibold text-white">
                        {item.symbol}{' '}
                        <span className="font-normal text-slate-400">· {item.name}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{item.description}</div>
                    </td>
                    <td className="py-3.5 pr-4 text-slate-300">{item.category}</td>
                    <td className="py-3.5 pr-4 text-slate-400">
                      {item.yieldOrDividend} · {item.expenseOrRating}
                    </td>
                    <td className="py-3.5 pr-4 text-right font-mono font-semibold text-white tabular-nums">
                      {formatCurrency(item.price)}
                    </td>
                    <td
                      className={`py-3.5 pr-4 text-right font-mono tabular-nums ${
                        item.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {item.change24h >= 0 ? '+' : ''}
                      {item.change24h}%
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedInstrument(item);
                          setOrderAmount('100');
                          setError(null);
                        }}
                        className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-500 whitespace-nowrap"
                      >
                        Buy
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
          <h3 className="mb-4 text-base font-semibold text-white">My Capital Allocations</h3>
          {state.instrumentHoldings.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-800 py-10 text-center">
              <p className="text-sm text-slate-300">No stocks, bonds, or ETFs held yet.</p>
              <button
                type="button"
                onClick={() => setViewTab('market')}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                Open Market Desk
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-2.5 pr-4">Symbol</th>
                    <th className="pb-2.5 pr-4">Category</th>
                    <th className="pb-2.5 pr-4 text-right">Units</th>
                    <th className="pb-2.5 pr-4 text-right">Avg Price</th>
                    <th className="pb-2.5 text-right">Market Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {state.instrumentHoldings.map((h) => (
                    <tr key={h.id}>
                      <td className="py-3 pr-4 font-semibold text-white">
                        {h.symbol} <span className="font-normal text-slate-400">· {h.name}</span>
                      </td>
                      <td className="py-3 pr-4 text-slate-300">{h.category}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-200">
                        {h.shares}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-300">
                        {formatCurrency(h.avgPrice)}
                      </td>
                      <td className="py-3 text-right font-mono font-semibold tabular-nums text-white">
                        {formatCurrency(h.shares * h.currentPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {selectedInstrument && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="buy-instrument-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#121826] p-6 shadow-2xl">
            <h3 id="buy-instrument-title" className="text-lg font-semibold text-white">
              Buy {selectedInstrument.symbol}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {selectedInstrument.name} · Current Price {formatCurrency(selectedInstrument.price)}
            </p>

            <form onSubmit={handleConfirmBuy} className="mt-5 space-y-4">
              <div>
                <label htmlFor="instrument-order-usd" className="block text-xs font-medium text-slate-300">
                  Order Amount USD (Available: {formatCurrency(state.walletBalance)})
                </label>
                <input
                  id="instrument-order-usd"
                  type="number"
                  min="10"
                  step="any"
                  value={orderAmount}
                  onChange={(e) => setOrderAmount(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Estimated Units</span>
                  <span className="font-mono text-white tabular-nums">
                    {((Number(orderAmount) || 0) / selectedInstrument.price).toFixed(4)}{' '}
                    {selectedInstrument.symbol}
                  </span>
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedInstrument(null)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
                >
                  Confirm Purchase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
