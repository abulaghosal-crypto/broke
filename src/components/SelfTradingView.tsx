import React, { useState } from 'react';
import { CandlestickChart, Plus, Wallet } from 'lucide-react';
import { SELF_TRADE_SYMBOLS } from '../data/catalog';
import { PlatformState, TradingAccountType } from '../types/platform';
import { formatCurrency } from '../utils/tradingEngine';
import { AreaSparkChart, ChartPoint } from './Charts';

interface SelfTradingViewProps {
  state: PlatformState;
  onInitializeAccount: (type: TradingAccountType, transferUsd: number) => string | null;
  onFundAccount: (type: TradingAccountType, amountUsd: number) => string | null;
  onPlaceOrder: (params: {
    accountType: TradingAccountType;
    symbol: string;
    side: 'LONG' | 'SHORT';
    orderType: 'Market' | 'Limit';
    sizeUsd: number;
    leverage: number;
    entryPrice: number;
  }) => string | null;
  onClosePosition: (positionId: string) => void;
  onNavigateWallet: () => void;
}

const ACCOUNT_TABS: { id: 'overview' | TradingAccountType; label: string }[] = [
  { id: 'overview', label: 'Account Hub' },
  { id: 'futures', label: 'Futures' },
  { id: 'margin', label: 'Margin' },
  { id: 'forex-live', label: 'Forex (Live)' },
  { id: 'forex-demo', label: 'Forex (Demo)' },
];

export const SelfTradingView: React.FC<SelfTradingViewProps> = ({
  state,
  onInitializeAccount,
  onFundAccount,
  onPlaceOrder,
  onClosePosition,
  onNavigateWallet,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | TradingAccountType>('overview');
  const [initModalType, setInitModalType] = useState<TradingAccountType | null>(null);
  const [transferAmount, setTransferAmount] = useState('25');
  const [modalError, setModalError] = useState<string | null>(null);

  const [selectedSymbolIdx, setSelectedSymbolIdx] = useState(0);
  const [side, setSide] = useState<'LONG' | 'SHORT'>('LONG');
  const [orderType, setOrderType] = useState<'Market' | 'Limit'>('Market');
  const [sizeInput, setSizeInput] = useState('100');
  const [leverage, setLeverage] = useState(5);
  const [orderFeedback, setOrderFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [fundAmount, setFundAmount] = useState('50');

  const handleConfirmInit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!initModalType) return;
    const amt = initModalType === 'forex-demo' ? 0 : Number(transferAmount);
    const err = onInitializeAccount(initModalType, amt);
    if (err) {
      setModalError(err);
      return;
    }
    const opened = initModalType;
    setInitModalType(null);
    setModalError(null);
    setActiveTab(opened);
  };

  const currentAccountType: TradingAccountType =
    activeTab === 'overview' ? 'futures' : activeTab;
  const currentAccount = state.tradingAccounts[currentAccountType];
  const symbols = SELF_TRADE_SYMBOLS[currentAccountType];
  const activeSymbol = symbols[selectedSymbolIdx] ?? symbols[0];

  // Build deterministic price curve around activeSymbol.price
  const priceSeries: ChartPoint[] = [
    { label: '09:00', value: Number((activeSymbol.price * 0.986).toFixed(4)) },
    { label: '10:00', value: Number((activeSymbol.price * 0.991).toFixed(4)) },
    { label: '11:00', value: Number((activeSymbol.price * 0.989).toFixed(4)) },
    { label: '12:00', value: Number((activeSymbol.price * 0.995).toFixed(4)) },
    { label: '13:00', value: Number((activeSymbol.price * 0.998).toFixed(4)) },
    { label: '14:00', value: Number((activeSymbol.price * 0.994).toFixed(4)) },
    { label: 'Now', value: activeSymbol.price },
  ];

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onPlaceOrder({
      accountType: currentAccountType,
      symbol: activeSymbol.symbol,
      side,
      orderType,
      sizeUsd: Number(sizeInput),
      leverage,
      entryPrice: activeSymbol.price,
    });
    if (err) {
      setOrderFeedback({ type: 'error', text: err });
    } else {
      setOrderFeedback({
        type: 'success',
        text: `${side} ${orderType} order placed on ${activeSymbol.symbol}.`,
      });
    }
  };

  const accountPositions = state.selfTradePositions.filter(
    (p) => activeTab === 'overview' || p.accountType === currentAccountType
  );

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#121826] p-1">
          {ACCOUNT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setSelectedSymbolIdx(0);
                setOrderFeedback(null);
              }}
              className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="text-slate-400">
            Primary Wallet:{' '}
            <strong className="font-mono text-white tabular-nums">
              {formatCurrency(state.walletBalance)}
            </strong>
          </span>
          <button
            type="button"
            onClick={onNavigateWallet}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            Deposit Funds
          </button>
        </div>
      </div>

      {activeTab === 'overview' ? (
        <div className="space-y-6">
          {/* Primary Wallet + 4 Sub-Accounts */}
          <div className="rounded-xl border border-slate-800 bg-[#121826] divide-y divide-slate-800">
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/15 text-blue-400 border border-blue-500/20 shrink-0">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-sm text-white">Primary Wallet</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-400">Active</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Main funding wallet for deposits, payouts, and trading transfers.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="text-right">
                  <p className="text-[11px] text-slate-400">Available</p>
                  <p className="font-mono text-base font-semibold text-white tabular-nums">
                    {formatCurrency(state.walletBalance)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onNavigateWallet}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
                >
                  Deposit
                </button>
              </div>
            </div>

            {(Object.keys(state.tradingAccounts) as TradingAccountType[]).map((key) => {
              const acc = state.tradingAccounts[key];
              return (
                <div
                  key={acc.type}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                      <CandlestickChart className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-sm font-semibold text-white">{acc.label}</span>
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                        <span className={acc.initialized ? 'text-emerald-400' : 'text-slate-400'}>
                          {acc.initialized ? 'Ready' : 'Not Initialized'}
                        </span>
                      </div>
                      <p className="mt-0.5 max-w-xl text-xs text-slate-400">{acc.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-right">
                      <p className="text-[11px] text-slate-400">Account Equity</p>
                      <p className="font-mono text-base font-semibold text-white tabular-nums">
                        {formatCurrency(acc.balance)}
                      </p>
                    </div>
                    {acc.initialized ? (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab(acc.type);
                          setSelectedSymbolIdx(0);
                        }}
                        className="rounded-lg border border-blue-500/40 bg-blue-600/15 px-4 py-2 text-xs font-medium text-blue-300 hover:bg-blue-600/25 whitespace-nowrap shrink-0"
                      >
                        Open Terminal
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setInitModalType(acc.type);
                          setTransferAmount(acc.type === 'forex-demo' ? '0' : '25');
                          setModalError(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Initialize
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* All Live Activity Table */}
          <section className="rounded-xl border border-slate-800 bg-[#121826] p-6">
            <h3 className="text-base font-semibold text-white">Self-Trading Positions</h3>
            <p className="mb-4 text-xs text-slate-400">
              Active and settled positions across Futures, Margin, and Forex accounts
            </p>
            {accountPositions.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-800 py-10 text-center">
                <p className="text-sm text-slate-400">No self-trading orders executed yet.</p>
                <p className="mt-1 text-xs text-slate-500">
                  Initialize any trading account above (try Forex Demo with $10,000 paper equity) to place an order.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-2.5 pr-4">Symbol</th>
                      <th className="pb-2.5 pr-4">Account</th>
                      <th className="pb-2.5 pr-4">Side</th>
                      <th className="pb-2.5 pr-4 text-right">Margin</th>
                      <th className="pb-2.5 pr-4 text-right">Entry Price</th>
                      <th className="pb-2.5 pr-4 text-right">PnL</th>
                      <th className="pb-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {accountPositions.map((pos) => (
                      <tr key={pos.id}>
                        <td className="py-3 pr-4 font-semibold text-white">{pos.symbol}</td>
                        <td className="py-3 pr-4 text-slate-400">{state.tradingAccounts[pos.accountType].label}</td>
                        <td className="py-3 pr-4 font-mono">
                          <span className={pos.side === 'LONG' ? 'text-emerald-400' : 'text-rose-400'}>
                            {pos.side} {pos.leverage}x
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-200">
                          {formatCurrency(pos.sizeUsd)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-300">
                          {pos.entryPrice}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-emerald-400">
                          {pos.status === 'Closed' ? formatCurrency(pos.pnl, true) : 'Open'}
                        </td>
                        <td className="py-3 text-right">
                          {pos.status === 'Open' ? (
                            <button
                              type="button"
                              onClick={() => onClosePosition(pos.id)}
                              className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
                            >
                              Close Position
                            </button>
                          ) : (
                            <span className="text-slate-500">Closed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      ) : !currentAccount.initialized ? (
        <div className="rounded-xl border border-slate-800 bg-[#121826] p-8 text-center">
          <h3 className="text-lg font-semibold text-white">{currentAccount.label} Not Initialized</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            {currentAccount.description}
          </p>
          <button
            type="button"
            onClick={() => {
              setInitModalType(currentAccount.type);
              setTransferAmount(currentAccount.type === 'forex-demo' ? '0' : '25');
              setModalError(null);
            }}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
          >
            Initialize {currentAccount.label}
          </button>
        </div>
      ) : (
        /* Active Trading Terminal */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Market Selector + Chart + Positions */}
          <div className="space-y-6 lg:col-span-8">
            <section className="rounded-xl border border-slate-800 bg-[#121826] p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  {symbols.map((item, idx) => (
                    <button
                      key={item.symbol}
                      type="button"
                      onClick={() => setSelectedSymbolIdx(idx)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        selectedSymbolIdx === idx
                          ? 'bg-blue-600 text-white'
                          : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {item.symbol}
                    </button>
                  ))}
                </div>

                <div className="text-right font-mono tabular-nums">
                  <span className="text-lg font-bold text-white">{activeSymbol.price}</span>
                  <span
                    className={`ml-2 text-xs font-medium ${
                      activeSymbol.change >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {activeSymbol.change >= 0 ? '+' : ''}
                    {activeSymbol.change}%
                  </span>
                </div>
              </div>

              <AreaSparkChart
                data={priceSeries}
                height={240}
                accentColor="#3B82F6"
                valuePrefix=""
                tightBounds
                ariaLabel={`${activeSymbol.symbol} Intraday Chart`}
              />
            </section>

            <section className="rounded-xl border border-slate-800 bg-[#121826] p-5">
              <h3 className="mb-3 text-sm font-semibold text-white">
                {currentAccount.label} Orders & Positions
              </h3>
              {accountPositions.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">
                  No open positions in {currentAccount.label}. Submit an order on the right to begin.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="pb-2 pr-3">Pair</th>
                        <th className="pb-2 pr-3">Side</th>
                        <th className="pb-2 pr-3 text-right">Margin</th>
                        <th className="pb-2 pr-3 text-right">Entry</th>
                        <th className="pb-2 pr-3 text-right">PnL</th>
                        <th className="pb-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {accountPositions.map((pos) => (
                        <tr key={pos.id}>
                          <td className="py-2.5 pr-3 font-semibold text-white">{pos.symbol}</td>
                          <td className="py-2.5 pr-3 font-mono">
                            <span className={pos.side === 'LONG' ? 'text-emerald-400' : 'text-rose-400'}>
                              {pos.side} {pos.leverage}x
                            </span>
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-200">
                            {formatCurrency(pos.sizeUsd)}
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-300">
                            {pos.entryPrice}
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-emerald-400">
                            {pos.status === 'Closed' ? formatCurrency(pos.pnl, true) : 'Active'}
                          </td>
                          <td className="py-2.5 text-right">
                            {pos.status === 'Open' ? (
                              <button
                                type="button"
                                onClick={() => onClosePosition(pos.id)}
                                className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-700"
                              >
                                Close
                              </button>
                            ) : (
                              <span className="text-slate-500">Settled</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          {/* Right: Order Ticket */}
          <div className="space-y-6 lg:col-span-4">
            <section className="rounded-xl border border-slate-800 bg-[#121826] p-5">
              <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <p className="text-xs text-slate-400">{currentAccount.label} Equity</p>
                  <p className="font-mono text-lg font-bold text-white tabular-nums">
                    {formatCurrency(currentAccount.balance)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const err = onFundAccount(currentAccountType, Number(fundAmount) || 25);
                    if (err) {
                      setOrderFeedback({ type: 'error', text: err });
                    } else {
                      setOrderFeedback({
                        type: 'success',
                        text:
                          currentAccountType === 'forex-demo'
                            ? 'Added $5,000.00 paper funds.'
                            : `Transferred ${formatCurrency(Number(fundAmount) || 25)} from Primary Wallet.`,
                      });
                    }
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  {currentAccountType === 'forex-demo' ? '+ $5k Paper' : '+ Add Margin'}
                </button>
              </div>

              <form onSubmit={handleSubmitOrder} className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSide('LONG')}
                    className={`rounded-lg py-2.5 text-xs font-semibold transition-colors ${
                      side === 'LONG'
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Buy / Long
                  </button>
                  <button
                    type="button"
                    onClick={() => setSide('SHORT')}
                    className={`rounded-lg py-2.5 text-xs font-semibold transition-colors ${
                      side === 'SHORT'
                        ? 'bg-rose-600 text-white'
                        : 'border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Sell / Short
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-900 p-1 border border-slate-800">
                  {(['Market', 'Limit'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setOrderType(t)}
                      className={`rounded-md py-1.5 text-xs font-medium ${
                        orderType === t ? 'bg-slate-800 text-white' : 'text-slate-400'
                      }`}
                    >
                      {t} Order
                    </button>
                  ))}
                </div>

                <div>
                  <label htmlFor="order-margin-usd" className="block text-xs font-medium text-slate-400">
                    Margin Allocation (USD)
                  </label>
                  <input
                    id="order-margin-usd"
                    type="number"
                    min="5"
                    step="any"
                    value={sizeInput}
                    onChange={(e) => setSizeInput(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="order-leverage" className="font-medium text-slate-400">
                      Leverage
                    </label>
                    <span className="font-mono font-semibold text-blue-400">{leverage}x</span>
                  </div>
                  <input
                    id="order-leverage"
                    type="range"
                    min={1}
                    max={20}
                    value={leverage}
                    onChange={(e) => setLeverage(Number(e.target.value))}
                    className="mt-2 w-full accent-blue-600"
                  />
                </div>

                <div className="space-y-1.5 border-t border-slate-800 pt-3 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Buying Power</span>
                    <span className="font-mono text-slate-200 tabular-nums">
                      {formatCurrency((Number(sizeInput) || 0) * leverage)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Execution Price</span>
                    <span className="font-mono text-slate-200 tabular-nums">{activeSymbol.price}</span>
                  </div>
                </div>

                {orderFeedback && (
                  <p
                    className={`rounded-lg px-3 py-2 text-xs ${
                      orderFeedback.type === 'error'
                        ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                        : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                    }`}
                  >
                    {orderFeedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  className={`w-full rounded-lg py-2.5 text-sm font-semibold text-white transition-colors ${
                    side === 'LONG'
                      ? 'bg-emerald-600 hover:bg-emerald-500'
                      : 'bg-rose-600 hover:bg-rose-500'
                  }`}
                >
                  Place {side} Order
                </button>
              </form>
            </section>
          </div>
        </div>
      )}

      {/* Initialize Account Dialog */}
      {initModalType && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="init-acc-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#121826] p-6 shadow-2xl">
            <h3 id="init-acc-title" className="text-lg font-semibold text-white">
              Initialize {state.tradingAccounts[initModalType].label}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {state.tradingAccounts[initModalType].description}
            </p>

            <form onSubmit={handleConfirmInit} className="mt-5 space-y-4">
              {initModalType === 'forex-demo' ? (
                <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-3.5 text-xs text-blue-200">
                  Demo accounts start immediately with <strong>$10,000.00</strong> in simulated paper funds. No wallet deduction required.
                </div>
              ) : (
                <div>
                  <label htmlFor="init-transfer-amount" className="block text-xs font-medium text-slate-300">
                    Initial Margin Transfer from Primary Wallet (Available: {formatCurrency(state.walletBalance)})
                  </label>
                  <input
                    id="init-transfer-amount"
                    type="number"
                    min="0"
                    step="any"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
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
                  onClick={() => setInitModalType(null)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
                >
                  Confirm & Open
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
