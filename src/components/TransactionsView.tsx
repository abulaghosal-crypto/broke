import React, { useState } from 'react';
import { Download, Search } from 'lucide-react';
import { PlatformState, TransactionStatus, TransactionType } from '../types/platform';
import {
  computePortfolioSummary,
  filterTransactions,
  formatCurrency,
  transactionsToCsv,
} from '../utils/tradingEngine';
import { AllocationDonut, AreaSparkChart } from './Charts';

interface TransactionsViewProps {
  state: PlatformState;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({ state }) => {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | TransactionType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TransactionStatus>('ALL');

  const summary = computePortfolioSummary(state);
  const filtered = filterTransactions(state.transactions, query, typeFilter, statusFilter);

  const balanceTrend = [...state.transactions]
    .reverse()
    .map((tx) => ({ label: tx.dateShort, value: tx.balanceAfter }));

  const handleExportCsv = () => {
    const csv = transactionsToCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'fortora-avex-transactions.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Money Flow Summary */}
      <section className="grid grid-cols-2 gap-4 rounded-xl border border-slate-800 bg-[#121826] p-6 lg:grid-cols-4">
        <div>
          <p className="text-xs text-slate-400">Net Cash Flow</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
            {formatCurrency(summary.netCashFlow, true)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Total Credits</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
            {formatCurrency(summary.totalCredits)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Total Debits</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
            {formatCurrency(summary.totalDebits)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Success Rate</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums">100%</p>
        </div>
      </section>

      {/* Balance Trend & Credit/Debit Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-800 bg-[#121826] p-5 lg:col-span-7">
          <h3 className="text-sm font-semibold text-white">Wallet Balance Trend</h3>
          <p className="mb-4 text-xs text-slate-400">Running available balance across ledger events</p>
          <AreaSparkChart
            data={balanceTrend}
            accentColor="#3B82F6"
            ariaLabel="Wallet Balance Trend"
          />
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#121826] p-5 lg:col-span-5">
          <h3 className="text-sm font-semibold text-white">Credits vs Debits</h3>
          <p className="mb-5 text-xs text-slate-400">Cumulative cashflow volume split</p>
          <AllocationDonut
            slices={[
              { label: 'Credits', value: summary.totalCredits, color: '#10B981' },
              { label: 'Debits', value: summary.totalDebits, color: '#EF4444' },
            ]}
            centerLabel="Net Flow"
            centerValue={formatCurrency(summary.netCashFlow, true)}
          />
        </section>
      </div>

      {/* Ledger Table */}
      <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">Transaction History</h3>
            <p className="text-xs text-slate-400">
              Showing {filtered.length} of {state.transactions.length} records
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ref or description..."
                aria-label="Search transactions"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by transaction type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'ALL' | TransactionType)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All Types</option>
              <option value="CREDIT">Credits</option>
              <option value="DEBIT">Debits</option>
            </select>

            <select
              aria-label="Filter by transaction status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TransactionStatus)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All Status</option>
              <option value="Success">Success</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2.5 pr-4">Reference</th>
                <th className="pb-2.5 pr-4">Date</th>
                <th className="pb-2.5 pr-4">Description</th>
                <th className="pb-2.5 pr-4">Type</th>
                <th className="pb-2.5 pr-4 text-right">Amount</th>
                <th className="pb-2.5 pr-4 text-right">Balance</th>
                <th className="pb-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-800/30">
                  <td className="py-3 pr-4 font-mono text-slate-400 whitespace-nowrap">
                    {tx.reference}
                  </td>
                  <td className="py-3 pr-4 font-mono text-slate-400 whitespace-nowrap">
                    {tx.date}
                  </td>
                  <td className="py-3 pr-4 text-slate-200">{tx.description}</td>
                  <td className="py-3 pr-4 font-mono">
                    <span className={tx.type === 'CREDIT' ? 'text-emerald-400' : 'text-rose-400'}>
                      {tx.type}
                    </span>
                  </td>
                  <td
                    className={`py-3 pr-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                      tx.type === 'CREDIT' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {tx.type === 'CREDIT' ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-300 whitespace-nowrap">
                    {formatCurrency(tx.balanceAfter)}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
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
  );
};
