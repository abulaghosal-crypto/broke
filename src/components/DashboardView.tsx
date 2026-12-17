import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  CandlestickChart,
  TrendingUp,
} from 'lucide-react';
import { NavSection, PlatformState } from '../types/platform';
import { computePortfolioSummary, formatCurrency } from '../utils/tradingEngine';
import { AllocationDonut, AreaSparkChart, ChartPoint } from './Charts';

interface DashboardViewProps {
  state: PlatformState;
  onNavigate: (section: NavSection, subTab?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ state, onNavigate }) => {
  const [chartWindow, setChartWindow] = useState<'7D' | '30D'>('7D');
  const summary = computePortfolioSummary(state);

  const dailyPoints: ChartPoint[] = [
    { label: 'Dec 10', value: 7.27 },
    { label: 'Dec 11', value: 18.82 },
    { label: 'Dec 12', value: 18.82 },
    { label: 'Dec 13', value: 18.82 },
    { label: 'Dec 14', value: 27.2 },
    { label: 'Dec 15', value: 37.11 },
    { label: 'Dec 16', value: 44.24 },
  ];

  // If user added recent profits or deposits, append today's point
  const totalBotTradesProfit = state.botTrades.reduce((s, t) => s + t.profit, 0);
  const chartData: ChartPoint[] =
    chartWindow === '7D'
      ? [
          ...dailyPoints,
          { label: 'Dec 17', value: Number(Math.max(44.24, totalBotTradesProfit).toFixed(2)) },
        ]
      : [
          { label: 'Nov 20', value: 0 },
          { label: 'Nov 28', value: 0 },
          { label: 'Dec 05', value: 0 },
          ...dailyPoints,
          { label: 'Dec 17', value: Number(Math.max(44.24, totalBotTradesProfit).toFixed(2)) },
        ];

  const allocationSlices = [
    { label: 'Trading Bots', value: summary.activeBotCapital, color: '#3B82F6' },
    { label: 'Wallet Cash', value: summary.walletBalance, color: '#10B981' },
    { label: 'Managed Plans', value: summary.activeInvestmentCapital, color: '#F59E0B' },
    { label: 'Equities & Copy', value: summary.instrumentsValue + summary.activeCopyCapital + summary.selfTradingBalance, color: '#6366F1' },
  ];

  const recentTx = state.transactions.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Primary Portfolio Header Strip */}
      <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Total Portfolio Balance · Aggregated across wallet, bots, and markets
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-4">
              <h2 className="font-mono text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
                {formatCurrency(summary.totalNetWorth)}
              </h2>
              <span className="font-mono text-sm font-medium text-emerald-400 tabular-nums">
                {formatCurrency(summary.totalProfitEarned, true)} lifetime profit
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('wallet', 'deposit')}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <ArrowDownLeft className="h-4 w-4" />
              Deposit
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wallet', 'withdraw')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <ArrowUpRight className="h-4 w-4" />
              Withdraw
            </button>
            <button
              type="button"
              onClick={() => onNavigate('self-trading')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <CandlestickChart className="h-4 w-4" />
              Trade
            </button>
            <button
              type="button"
              onClick={() => onNavigate('investments')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <TrendingUp className="h-4 w-4" />
              Invest
            </button>
          </div>
        </div>

        {/* 4 Key Figures */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-800/90 pt-5 lg:grid-cols-4">
          <div>
            <p className="text-xs text-slate-400">Available Wallet</p>
            <p className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
              {formatCurrency(summary.walletBalance)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Active Bot Capital</p>
            <p className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
              {formatCurrency(summary.activeBotCapital)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Managed & Markets</p>
            <p className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
              {formatCurrency(
                summary.activeInvestmentCapital +
                  summary.instrumentsValue +
                  summary.activeCopyCapital +
                  summary.selfTradingBalance
              )}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Net Cash Flow</p>
            <p className="mt-1 font-mono text-lg font-semibold text-emerald-400 tabular-nums">
              {formatCurrency(summary.netCashFlow, true)}
            </p>
          </div>
        </div>
      </section>

      {/* Analytics Row: Cumulative Earnings + Asset Allocation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-800 bg-[#121826] p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-white">Cumulative Profit Trend</h3>
              <p className="text-xs text-slate-400">Realized trading and strategy returns over time</p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-900 p-1 border border-slate-800">
              {(['7D', '30D'] as const).map((win) => (
                <button
                  key={win}
                  type="button"
                  onClick={() => setChartWindow(win)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    chartWindow === win
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {win}
                </button>
              ))}
            </div>
          </div>
          <AreaSparkChart
            data={chartData}
            accentColor="#10B981"
            ariaLabel="Cumulative Profit Trend"
          />
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#121826] p-6 lg:col-span-5">
          <div>
            <h3 className="text-base font-semibold text-white">Capital Allocation</h3>
            <p className="mb-6 text-xs text-slate-400">Distribution across cash, bots, and markets</p>
            <AllocationDonut
              slices={allocationSlices}
              centerLabel="Total Assets"
              centerValue={formatCurrency(summary.totalNetWorth)}
            />
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4 text-xs">
            <span className="text-slate-400">
              KYC Status: <strong className="font-medium text-emerald-400">{state.kyc.status}</strong>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('bots')}
              className="inline-flex items-center gap-1 font-medium text-blue-400 hover:text-blue-300"
            >
              Manage Strategies <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>

      {/* Active Strategies & Recent Ledger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-800 bg-[#121826] p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">Active Strategies</h3>
              <p className="text-xs text-slate-400">Running bots and managed plans</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('bots')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
            >
              Explore Bots
            </button>
          </div>

          <div className="divide-y divide-slate-800">
            {state.activeBots.map((bot) => (
              <div key={bot.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/15 text-blue-400 border border-blue-500/20 shrink-0">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{bot.name}</p>
                      <p className="text-xs text-slate-400">
                        {bot.market} · {bot.tradesCount} trades · Ends {bot.endDate}
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <p className="text-sm font-semibold text-white">
                      {formatCurrency(bot.activeCapital)}
                    </p>
                    <p className="text-xs text-emerald-400">
                      {formatCurrency(bot.currentProfit, true)}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {state.activeInvestments.map((inv) => (
              <div key={inv.id} className="py-3.5 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-white">{inv.planName}</p>
                    <p className="text-xs text-slate-400">
                      {inv.sectorName} · {inv.roiPercent}% ROI · {inv.termLabel}
                    </p>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <p className="text-sm font-semibold text-white">
                      {formatCurrency(inv.investedAmount)}
                    </p>
                    <p className="text-xs text-slate-400">{inv.nextPayout} payout</p>
                  </div>
                </div>
              </div>
            ))}

            {state.activeBots.length === 0 && state.activeInvestments.length === 0 && (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-400">No active strategies running.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('investments')}
                  className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
                >
                  Browse Investment Plans
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#121826] p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">Recent Ledger Activity</h3>
              <p className="text-xs text-slate-400">Latest credits, activations, and transfers</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
            >
              Full Ledger
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                  <th className="pb-2.5 pr-4">Reference</th>
                  <th className="pb-2.5 pr-4">Description</th>
                  <th className="pb-2.5 pr-4 text-right">Amount</th>
                  <th className="pb-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {recentTx.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 pr-4 font-mono text-xs text-slate-400 whitespace-nowrap">
                      {tx.reference}
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-slate-200">
                      <div className="font-medium text-slate-200">{tx.description}</div>
                      <div className="text-[11px] text-slate-500">{tx.date}</div>
                    </td>
                    <td
                      className={`py-2.5 pr-4 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                        tx.type === 'CREDIT' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {tx.type === 'CREDIT' ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="py-2.5 text-right text-xs whitespace-nowrap">
                      <span
                        className={
                          tx.status === 'Success'
                            ? 'text-emerald-400'
                            : tx.status === 'Pending'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
