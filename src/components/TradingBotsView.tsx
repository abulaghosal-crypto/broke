import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Play, Search } from 'lucide-react';
import { BOT_TEMPLATES } from '../data/catalog';
import { PlatformState, TradingBotTemplate } from '../types/platform';
import { formatCurrency } from '../utils/tradingEngine';
import { AllocationDonut, AreaSparkChart, ChartPoint } from './Charts';

interface TradingBotsViewProps {
  state: PlatformState;
  onActivateBot: (template: TradingBotTemplate, amount: number) => string | null;
  onNavigateDeposit: () => void;
}

type BotSubTab = 'available' | 'activations' | 'logs' | 'summary';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const ACCENT_STYLES: Record<
  TradingBotTemplate['accent'],
  {
    codeText: string;
    cardBorder: string;
    button: string;
  }
> = {
  emerald: {
    codeText: 'text-emerald-400',
    cardBorder: 'border-slate-800 bg-[#121826]',
    button: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
  },
  cyan: {
    codeText: 'text-cyan-400',
    cardBorder: 'border-cyan-500/70 bg-[#121B2D]',
    button: 'bg-cyan-500 text-slate-950 hover:bg-cyan-400',
  },
  amber: {
    codeText: 'text-amber-400',
    cardBorder: 'border-slate-800 bg-[#121826]',
    button: 'bg-amber-500 text-slate-950 hover:bg-amber-400',
  },
};

export const TradingBotsView: React.FC<TradingBotsViewProps> = ({
  state,
  onActivateBot,
  onNavigateDeposit,
}) => {
  const [subTab, setSubTab] = useState<BotSubTab>('available');
  const [selectedBot, setSelectedBot] = useState<TradingBotTemplate | null>(null);
  const [capitalInput, setCapitalInput] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [logSearch, setLogSearch] = useState('');
  const [trendRange, setTrendRange] = useState<'7D' | '1M' | '3M'>('7D');

  const totalBotProfit = state.activeBots.reduce((s, b) => s + b.currentProfit, 0);
  const totalTrades = state.botTrades.length;

  const filteredLogs = state.botTrades.filter((t) => {
    const q = logSearch.trim().toLowerCase();
    if (!q) return true;
    return t.pair.toLowerCase().includes(q) || t.exchange.toLowerCase().includes(q);
  });

  const dailyEarningsData: ChartPoint[] = [
    { label: 'Dec 10', value: 7.27 },
    { label: 'Dec 11', value: 11.55 },
    { label: 'Dec 12', value: 0 },
    { label: 'Dec 13', value: 0 },
    { label: 'Dec 14', value: 8.38 },
    { label: 'Dec 15', value: 9.91 },
    { label: 'Dec 16', value: 7.13 },
  ];

  const pairTotals: Record<string, number> = {};
  state.botTrades.forEach((t) => {
    pairTotals[t.pair] = (pairTotals[t.pair] ?? 0) + t.profit;
  });
  const pairColors = ['#3B82F6', '#06B6D4', '#10B981', '#F59E0B'];
  const pairSlices = Object.entries(pairTotals).map(([label, value], i) => ({
    label,
    value,
    color: pairColors[i % pairColors.length],
  }));

  const exchangeTotals: Record<string, number> = {};
  state.botTrades.forEach((t) => {
    exchangeTotals[t.exchange] = (exchangeTotals[t.exchange] ?? 0) + t.profit;
  });
  const exchangeSlices = Object.entries(exchangeTotals).map(([label, value], i) => ({
    label,
    value,
    color: pairColors[i % pairColors.length],
  }));

  const handleConfirmActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBot) return;
    const err = onActivateBot(selectedBot, Number(capitalInput));
    if (err) {
      setModalError(err);
      return;
    }
    setSelectedBot(null);
    setModalError(null);
    setSubTab('activations');
  };

  const lowestMinCapital = Math.min(...BOT_TEMPLATES.map((b) => b.minCapital));
  const hasDeployableBalance = state.walletBalance >= lowestMinCapital;

  return (
    <div className="space-y-6">
      {/* Section Hero & Clean Sub-Tab Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-emerald-400">
            Automated Investing
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white text-balance sm:text-3xl">
            Invest Auto Bot &amp; Trade
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Choose a bot below and deploy to start automated trading instantly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 self-start rounded-lg border border-slate-800 bg-[#121826] p-1 lg:self-auto">
          {[
            { id: 'available' as const, label: `Available Bots (${BOT_TEMPLATES.length})` },
            { id: 'activations' as const, label: `My Activations (${state.activeBots.length})` },
            { id: 'logs' as const, label: 'Trade Logs' },
            { id: 'summary' as const, label: 'Daily Summary' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                subTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'available' && (
        <div className="space-y-4">
          <section className="rounded-2xl border border-slate-800/90 bg-[#0F1523] p-5 sm:p-6">
            {/* Panel Header + Balance Indicator */}
            <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Available AI Bots</h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  If deposit balance is available, click &ldquo;Run AI Bot&rdquo; to start trading instantly.
                </p>
              </div>

              <div
                className={`flex items-center justify-between gap-4 rounded-lg border px-4 py-2.5 text-xs sm:justify-start ${
                  hasDeployableBalance
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-300'
                }`}
              >
                <div>
                  <span className="text-slate-300">Account Balance: </span>
                  <strong className="font-mono font-bold text-white tabular-nums">
                    {formatCurrency(state.walletBalance)}
                  </strong>
                  <span className="ml-1.5 font-medium">
                    ({hasDeployableBalance ? 'Deposit Available' : 'Deposit Required'})
                  </span>
                </div>
                {!hasDeployableBalance && (
                  <button
                    type="button"
                    onClick={onNavigateDeposit}
                    className="rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap shrink-0"
                  >
                    Deposit
                  </button>
                )}
              </div>
            </div>

            {/* 3 Bot Cards Grid */}
            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
              {BOT_TEMPLATES.map((bot) => {
                const styles = ACCENT_STYLES[bot.accent];
                const canAfford = state.walletBalance >= bot.minCapital;
                return (
                  <article
                    key={bot.id}
                    className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${styles.cardBorder}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`font-mono font-medium ${styles.codeText}`}>
                          {bot.code} <span aria-hidden="true">·</span> {bot.market}
                        </span>
                        {bot.popular && (
                          <span className="font-semibold text-cyan-400">Popular</span>
                        )}
                      </div>

                      <h4 className="mt-2.5 text-2xl font-bold tracking-tight text-white">
                        {bot.name}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {bot.description}
                      </p>

                      <dl className="mt-5 divide-y divide-slate-800/80 border-y border-slate-800/80">
                        <div className="py-3">
                          <dt className="text-xs text-slate-400">Duration</dt>
                          <dd className="mt-1 text-base font-semibold text-white">
                            {bot.durationLabel}
                          </dd>
                        </div>
                        <div className="py-3">
                          <dt className="text-xs text-slate-400">Minimum Capital</dt>
                          <dd className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                            {formatCurrency(bot.minCapital)}
                          </dd>
                        </div>
                        <div className="py-3">
                          <dt className="text-xs text-slate-400">Expected ROI · Daily</dt>
                          <dd className="mt-1 font-mono text-base font-bold text-white tabular-nums">
                            {bot.dailyReturnLabel}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-4">
                        <p className="text-[11px] font-medium text-slate-400">Trading Schedule</p>
                        <div className="mt-2 grid grid-cols-7 gap-1.5">
                          {WEEK_DAYS.map((day) => {
                            const active = bot.schedule.includes(day);
                            return (
                              <span
                                key={day}
                                className={`rounded-md border py-1 text-center text-[11px] font-medium ${
                                  active
                                    ? 'border-indigo-500/35 bg-indigo-500/20 text-indigo-200'
                                    : 'border-slate-800 bg-slate-900/60 text-slate-500'
                                }`}
                              >
                                {day}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 space-y-3">
                      {canAfford ? (
                        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-[11px] leading-tight text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span>
                            Account balance OK (
                            <span className="font-mono font-semibold tabular-nums">
                              {formatCurrency(state.walletBalance)}
                            </span>{' '}
                            available)
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11px] leading-tight text-amber-300">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                          <span>
                            Min. capital:{' '}
                            <span className="font-mono font-semibold tabular-nums">
                              {formatCurrency(bot.minCapital)}
                            </span>{' '}
                            (deposit required)
                          </span>
                        </div>
                      )}

                      <button
                        type="button"
                        aria-label={`Run AI Bot: ${bot.name}`}
                        onClick={() => {
                          setSelectedBot(bot);
                          setCapitalInput(String(bot.minCapital));
                          setModalError(null);
                        }}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${styles.button}`}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Run AI Bot</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <p className="text-xs text-slate-500">
            Demo catalogue data only. Displayed ROI is not a guarantee or promise of actual returns, and no live trading is connected.
          </p>
        </div>
      )}

      {subTab === 'activations' && (
        <div className="space-y-4">
          {state.activeBots.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-[#121826] p-10 text-center">
              <p className="text-sm text-slate-300">No active trading bots yet.</p>
              <button
                type="button"
                onClick={() => setSubTab('available')}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                Browse Available Bots
              </button>
            </div>
          ) : (
            state.activeBots.map((bot) => {
              const roiPct =
                bot.activeCapital > 0
                  ? ((bot.currentProfit / bot.activeCapital) * 100).toFixed(2)
                  : '0.00';
              return (
                <section
                  key={bot.id}
                  className="rounded-xl border border-slate-800 bg-[#121826] p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <h3 className="text-base font-semibold text-white">{bot.name}</h3>
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                        <span className="font-medium text-emerald-400">{bot.status}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        Started {bot.startedAt} · {bot.tradesCount} trades executed · Exchanges:{' '}
                        {bot.exchanges.join(', ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSubTab('logs')}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
                    >
                      View Trading Logs
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-800 pt-5 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-slate-400">Active Capital</p>
                      <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                        {formatCurrency(bot.activeCapital)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Current Profit</p>
                      <p className="mt-1 font-mono text-xl font-bold text-emerald-400 tabular-nums">
                        {formatCurrency(bot.currentProfit, true)}{' '}
                        <span className="text-xs font-medium">({roiPct}%)</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">End Date &amp; Runtime</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-slate-200 tabular-nums">
                        {bot.endDate} ({bot.progressPercent}%)
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full bg-blue-600 transition-all"
                        style={{ width: `${bot.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </section>
              );
            })
          )}
        </div>
      )}

      {subTab === 'logs' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-800 bg-[#121826] p-5 lg:grid-cols-4">
            <div>
              <p className="text-xs text-slate-400">Total Profit</p>
              <p className="mt-1 font-mono text-xl font-bold text-emerald-400 tabular-nums">
                {formatCurrency(totalBotProfit, true)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Today&apos;s Profit</p>
              <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">+$0.00</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Active Bots</p>
              <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                {state.activeBots.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Total Trades</p>
              <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                {totalTrades}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-slate-800 bg-[#121826] p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">Daily Profit Performance</h3>
                  <p className="text-xs text-slate-400">Realized bot profit by execution day</p>
                </div>
                <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1">
                  {(['7D', '1M', '3M'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setTrendRange(r)}
                      className={`rounded px-2.5 py-1 text-xs font-medium ${
                        trendRange === r ? 'bg-blue-600 text-white' : 'text-slate-400'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <AreaSparkChart
                data={dailyEarningsData}
                accentColor="#3B82F6"
                ariaLabel="Bot Daily Profit Performance"
              />
            </section>

            <section className="rounded-xl border border-slate-800 bg-[#121826] p-5 lg:col-span-5">
              <h3 className="text-sm font-semibold text-white">Profit by Trading Pair</h3>
              <p className="mb-5 text-xs text-slate-400">Distribution across executed symbols</p>
              <AllocationDonut
                slices={pairSlices}
                centerLabel="Total"
                centerValue={formatCurrency(totalBotProfit)}
              />
            </section>
          </div>

          <section className="rounded-xl border border-slate-800 bg-[#121826] p-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Trade Execution History</h3>
                <p className="text-xs text-slate-400">Verified bot executions and profit distributions</p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="Search pair or exchange..."
                  aria-label="Search bot trade logs"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-2.5 pr-4">Pair &amp; Exchange</th>
                    <th className="pb-2.5 pr-4">Timestamp</th>
                    <th className="pb-2.5 pr-4">Direction</th>
                    <th className="pb-2.5 pr-4 text-right">Entry</th>
                    <th className="pb-2.5 text-right">Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/30">
                      <td className="py-3 pr-4">
                        <span className="font-semibold text-white">{log.pair}</span>
                        <span className="ml-2 text-slate-400">· {log.exchange}</span>
                      </td>
                      <td className="py-3 pr-4 font-mono text-slate-400">{log.timestamp}</td>
                      <td className="py-3 pr-4 font-mono text-emerald-400">
                        {log.direction} {log.leverage}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-200">
                        {formatCurrency(log.entryAmount)}
                      </td>
                      <td className="py-3 text-right font-mono font-semibold tabular-nums text-emerald-400">
                        {formatCurrency(log.profit, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {subTab === 'summary' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-slate-800 bg-[#121826] p-5">
              <h3 className="mb-4 text-sm font-semibold text-white">Profit by Pair</h3>
              <AllocationDonut
                slices={pairSlices}
                centerLabel="Net Profit"
                centerValue={formatCurrency(totalBotProfit)}
              />
            </section>
            <section className="rounded-xl border border-slate-800 bg-[#121826] p-5">
              <h3 className="mb-4 text-sm font-semibold text-white">Profit by Exchange</h3>
              <AllocationDonut
                slices={exchangeSlices}
                centerLabel="Net Profit"
                centerValue={formatCurrency(totalBotProfit)}
              />
            </section>
          </div>

          <section className="rounded-xl border border-slate-800 bg-[#121826] p-5">
            <h3 className="mb-4 text-sm font-semibold text-white">Daily Trading Journey</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {state.botTrades.map((trade) => (
                <div
                  key={trade.id}
                  className="rounded-lg border border-slate-800 bg-slate-900/50 p-4"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-medium text-white">{trade.dateKey}</span>
                    <span className="font-mono">{trade.exchange}</span>
                  </div>
                  <p className="mt-2 font-mono text-xl font-bold text-emerald-400 tabular-nums">
                    {formatCurrency(trade.profit, true)}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5 text-xs text-slate-400">
                    <span>Pair: {trade.pair}</span>
                    <span className="font-mono text-slate-200">
                      Entry {formatCurrency(trade.entryAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Run AI Bot Modal */}
      {selectedBot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="activate-bot-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#121826] p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
              <span className="font-mono">
                {selectedBot.code} · {selectedBot.market}
              </span>
              <span>{selectedBot.durationLabel}</span>
            </div>
            <h3 id="activate-bot-title" className="mt-1.5 text-lg font-semibold text-white">
              Deploy {selectedBot.name}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {selectedBot.dailyReturnLabel} · Minimum {formatCurrency(selectedBot.minCapital)}
            </p>

            <form onSubmit={handleConfirmActivate} className="mt-5 space-y-4">
              <div>
                <label htmlFor="bot-capital-amount" className="block text-xs font-medium text-slate-300">
                  Allocation Capital (Available:{' '}
                  <span className="font-mono tabular-nums">
                    {formatCurrency(state.walletBalance)}
                  </span>
                  )
                </label>
                <input
                  id="bot-capital-amount"
                  type="number"
                  min={selectedBot.minCapital}
                  step="any"
                  value={capitalInput}
                  onChange={(e) => setCapitalInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs space-y-2">
                <div className="flex justify-between text-slate-400">
                  <span>Estimated Daily Yield</span>
                  <span className="font-mono text-emerald-400 tabular-nums">
                    {formatCurrency((Number(capitalInput) || 0) * selectedBot.dailyYieldRate, true)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Trading Schedule</span>
                  <span className="text-slate-200">{selectedBot.schedule.join(', ')}</span>
                </div>
              </div>

              {state.walletBalance < selectedBot.minCapital && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-300">
                  <span>
                    Need {formatCurrency(selectedBot.minCapital - state.walletBalance)} more in wallet to deploy.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBot(null);
                      onNavigateDeposit();
                    }}
                    className="rounded-md bg-amber-500 px-3 py-1 font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap shrink-0"
                  >
                    Deposit Funds
                  </button>
                </div>
              )}

              {modalError && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {modalError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedBot(null)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
                >
                  Confirm Activation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
