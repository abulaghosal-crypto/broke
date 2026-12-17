import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { PAYMENT_GATEWAYS } from '../data/catalog';
import { PaymentGateway, PayoutStatus, PlatformState } from '../types/platform';
import { calculateWithdrawalPreview, formatCurrency } from '../utils/tradingEngine';
import { GatewayBadgeIcon } from './BrandAndIcons';

interface WalletViewProps {
  state: PlatformState;
  initialTab?: 'deposit' | 'withdraw' | 'history';
  onDeposit: (gateway: PaymentGateway, amount: number) => string | null;
  onWithdraw: (gateway: PaymentGateway, amount: number, destination: string) => string | null;
}

export const WalletView: React.FC<WalletViewProps> = ({
  state,
  initialTab = 'deposit',
  onDeposit,
  onWithdraw,
}) => {
  const [tab, setTab] = useState<'deposit' | 'withdraw' | 'history'>(initialTab);
  const [selectedGatewayId, setSelectedGatewayId] = useState(PAYMENT_GATEWAYS[0].id);
  const [depositAmount, setDepositAmount] = useState('100');
  const [withdrawAmount, setWithdrawAmount] = useState('25');
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [historyStatus, setHistoryStatus] = useState<'ALL' | PayoutStatus>('ALL');
  const [historySearch, setHistorySearch] = useState('');

  useEffect(() => {
    setTab(initialTab);
    setFeedback(null);
  }, [initialTab]);

  const gateway =
    PAYMENT_GATEWAYS.find((g) => g.id === selectedGatewayId) ?? PAYMENT_GATEWAYS[0];

  const withdrawPreview = calculateWithdrawalPreview(Number(withdrawAmount), gateway);

  const totalWithdrawn = state.transfers
    .filter((t) => t.kind === 'Withdrawal' && t.status === 'Approved')
    .reduce((s, t) => s + t.amount, 0);
  const pendingWithdrawals = state.transfers
    .filter((t) => t.kind === 'Withdrawal' && t.status === 'Pending')
    .reduce((s, t) => s + t.amount, 0);

  const filteredTransfers = state.transfers.filter((t) => {
    if (historyStatus !== 'ALL' && t.status !== historyStatus) return false;
    const q = historySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      t.reference.toLowerCase().includes(q) ||
      t.gatewayName.toLowerCase().includes(q) ||
      t.kind.toLowerCase().includes(q)
    );
  });

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onDeposit(gateway, Number(depositAmount));
    if (err) {
      setFeedback({ type: 'error', text: err });
      return;
    }
    setFeedback({
      type: 'success',
      text: `Deposited ${formatCurrency(Number(depositAmount))} via ${gateway.name}.`,
    });
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onWithdraw(gateway, Number(withdrawAmount), withdrawAddress);
    if (err) {
      setFeedback({ type: 'error', text: err });
      return;
    }
    setWithdrawAddress('');
    setFeedback({
      type: 'success',
      text: `Withdrawal request of ${formatCurrency(Number(withdrawAmount))} submitted via ${gateway.name}.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Wallet Balance & Tabs */}
      <section className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#121826] p-6 sm:grid-cols-4">
        <div>
          <p className="text-xs text-slate-400">Available Balance</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
            {formatCurrency(state.walletBalance)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Pending Withdrawals</p>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-400 tabular-nums">
            {formatCurrency(pendingWithdrawals)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Completed Payouts</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
            {formatCurrency(totalWithdrawn)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Withdrawal Fee</p>
          <p className="mt-1 text-xl font-semibold text-slate-200">
            <span className="font-mono tabular-nums">{gateway.feePercent}%</span>{' '}
            <span className="text-sm font-normal text-slate-400">· {gateway.processingTime}</span>
          </p>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#121826] p-1 w-fit">
        {[
          { id: 'deposit' as const, label: 'Deposit Funds' },
          { id: 'withdraw' as const, label: 'New Withdrawal' },
          { id: 'history' as const, label: `Transfer History (${state.transfers.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              setFeedback(null);
            }}
            className={`rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === item.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {(tab === 'deposit' || tab === 'withdraw') && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Gateway Selector */}
          <section className="space-y-3 lg:col-span-7">
            <h3 className="text-sm font-semibold text-white">Select Payment Gateway</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PAYMENT_GATEWAYS.map((gw) => {
                const selected = gw.id === selectedGatewayId;
                return (
                  <button
                    key={gw.id}
                    type="button"
                    onClick={() => {
                      setSelectedGatewayId(gw.id);
                      setFeedback(null);
                    }}
                    className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-colors ${
                      selected
                        ? 'border-blue-500 bg-blue-600/10'
                        : 'border-slate-800 bg-[#121826] hover:border-slate-700'
                    }`}
                  >
                    <GatewayBadgeIcon symbol={gw.symbol} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white">{gw.name}</span>
                        <span className="text-[11px] font-mono text-slate-400">{gw.rateLabel}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">{gw.network}</p>
                      <p className="mt-2 font-mono text-[11px] text-slate-400 tabular-nums">
                        Min {formatCurrency(gw.minAmount)} · Fee{' '}
                        {tab === 'deposit' ? '0%' : `${gw.feePercent}%`} · {gw.processingTime}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Action Form */}
          <section className="rounded-xl border border-slate-800 bg-[#121826] p-6 lg:col-span-5">
            {tab === 'deposit' ? (
              <form onSubmit={handleDepositSubmit} className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-white">Deposit via {gateway.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Zero deposit fee · Instant credit to Primary Wallet
                  </p>
                </div>

                <div>
                  <label htmlFor="deposit-amount-input" className="block text-xs font-medium text-slate-300">
                    Deposit Amount (USD)
                  </label>
                  <input
                    id="deposit-amount-input"
                    type="number"
                    min={gateway.minAmount}
                    step="any"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {[50, 100, 500, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDepositAmount(String(preset))}
                      className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1 font-mono text-xs text-slate-300 hover:bg-slate-800"
                    >
                      +${preset}
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5 border-t border-slate-800 pt-3 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Network</span>
                    <span className="text-slate-200">{gateway.network}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Processing Fee</span>
                    <span className="font-mono text-emerald-400">$0.00</span>
                  </div>
                </div>

                {feedback && (
                  <p
                    className={`rounded-lg px-3 py-2 text-xs ${
                      feedback.type === 'error'
                        ? 'border border-rose-500/30 bg-rose-500/10 text-rose-300'
                        : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Confirm Deposit
                </button>
              </form>
            ) : (
              <form onSubmit={handleWithdrawSubmit} className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-white">Withdraw via {gateway.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Available: {formatCurrency(state.walletBalance)} · Fee {gateway.feePercent}%
                  </p>
                </div>

                <div>
                  <label htmlFor="withdraw-amount-input" className="block text-xs font-medium text-slate-300">
                    Withdrawal Amount (USD)
                  </label>
                  <input
                    id="withdraw-amount-input"
                    type="number"
                    min={gateway.minAmount}
                    step="any"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="withdraw-address-input" className="block text-xs font-medium text-slate-300">
                    Destination {gateway.symbol} Wallet Address
                  </label>
                  <input
                    id="withdraw-address-input"
                    type="text"
                    value={withdrawAddress}
                    onChange={(e) => setWithdrawAddress(e.target.value)}
                    placeholder={`Enter ${gateway.network} address...`}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5 border-t border-slate-800 pt-3 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Platform Fee ({gateway.feePercent}%)</span>
                    <span className="font-mono text-slate-200 tabular-nums">
                      {formatCurrency(withdrawPreview.fee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300 font-medium">
                    <span>Net Payout</span>
                    <span className="font-mono text-emerald-400 tabular-nums">
                      {formatCurrency(withdrawPreview.netPayout)}
                    </span>
                  </div>
                </div>

                {feedback && (
                  <p
                    className={`rounded-lg px-3 py-2 text-xs ${
                      feedback.type === 'error'
                        ? 'border border-rose-500/30 bg-rose-500/10 text-rose-300'
                        : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Request Withdrawal
                </button>
              </form>
            )}
          </section>
        </div>
      )}

      {tab === 'history' && (
        <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'Pending', 'Approved', 'Failed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setHistoryStatus(status)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    historyStatus === status
                      ? 'bg-slate-800 text-white border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {status === 'ALL' ? 'All Transfers' : status}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search reference or method..."
                aria-label="Search transfer history"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {filteredTransfers.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-800 py-10 text-center">
              <p className="text-sm text-slate-300">No transfer records match this filter.</p>
              <button
                type="button"
                onClick={() => setTab('withdraw')}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                Request Withdrawal
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-2.5 pr-4">Reference</th>
                    <th className="pb-2.5 pr-4">Type</th>
                    <th className="pb-2.5 pr-4">Method</th>
                    <th className="pb-2.5 pr-4">Date</th>
                    <th className="pb-2.5 pr-4 text-right">Amount</th>
                    <th className="pb-2.5 pr-4 text-right">Net</th>
                    <th className="pb-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredTransfers.map((trf) => (
                    <tr key={trf.id}>
                      <td className="py-3 pr-4 font-mono text-slate-400">{trf.reference}</td>
                      <td className="py-3 pr-4 font-medium text-white">{trf.kind}</td>
                      <td className="py-3 pr-4 text-slate-300">{trf.gatewayName}</td>
                      <td className="py-3 pr-4 font-mono text-slate-400">{trf.date}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-200">
                        {formatCurrency(trf.amount)}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-emerald-400">
                        {formatCurrency(trf.netAmount)}
                      </td>
                      <td className="py-3 text-right">
                        <span
                          className={
                            trf.status === 'Approved'
                              ? 'text-emerald-400'
                              : trf.status === 'Pending'
                              ? 'text-amber-400'
                              : 'text-rose-400'
                          }
                        >
                          {trf.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
