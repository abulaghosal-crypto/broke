import {
  ActiveBot,
  ActiveCopyPosition,
  ActiveInvestment,
  CapitalInstrument,
  InvestmentPlan,
  LeadTrader,
  LedgerTransaction,
  PaymentGateway,
  PlatformState,
  TradingAccountType,
  TradingBotTemplate,
  TransactionStatus,
  TransactionType,
} from '../types/platform';

export interface PortfolioSummary {
  totalNetWorth: number;
  walletBalance: number;
  activeBotCapital: number;
  activeInvestmentCapital: number;
  activeCopyCapital: number;
  selfTradingBalance: number;
  instrumentsValue: number;
  totalProfitEarned: number;
  totalCredits: number;
  totalDebits: number;
  netCashFlow: number;
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(value: number, showSign = false): string {
  const rounded = round2(value);
  const absFormatted = Math.abs(rounded).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (rounded < 0) {
    return `-$${absFormatted}`;
  }
  if (showSign && rounded > 0) {
    return `+$${absFormatted}`;
  }
  return `$${absFormatted}`;
}

function makeRef(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 3; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}...${suffix}`;
}

function nowLabel(): string {
  return 'Dec 17, 2026 11:40';
}

export function computePortfolioSummary(state: PlatformState): PortfolioSummary {
  const activeBotCapital = round2(
    state.activeBots
      .filter((b) => b.status === 'Active')
      .reduce((sum, b) => sum + b.activeCapital, 0)
  );
  const activeInvestmentCapital = round2(
    state.activeInvestments
      .filter((inv) => inv.status === 'Running')
      .reduce((sum, inv) => sum + inv.investedAmount, 0)
  );
  const activeCopyCapital = round2(
    state.copyPositions
      .filter((c) => c.status === 'Active')
      .reduce((sum, c) => sum + c.allocatedCapital, 0)
  );
  const selfTradingBalance = round2(
    Object.values(state.tradingAccounts)
      .filter((acc) => acc.type !== 'forex-demo' && acc.initialized)
      .reduce((sum, acc) => sum + acc.balance, 0)
  );
  const instrumentsValue = round2(
    state.instrumentHoldings.reduce((sum, h) => sum + h.shares * h.currentPrice, 0)
  );

  const botProfit = state.activeBots.reduce((sum, b) => sum + b.currentProfit, 0);
  const invProfit = state.activeInvestments.reduce((sum, inv) => sum + inv.earnedSoFar, 0);
  const copyProfit = state.copyPositions.reduce((sum, c) => sum + c.currentProfit, 0);
  const totalProfitEarned = round2(botProfit + invProfit + copyProfit);

  const totalNetWorth = round2(
    state.walletBalance +
      activeBotCapital +
      activeInvestmentCapital +
      activeCopyCapital +
      selfTradingBalance +
      instrumentsValue
  );

  const totalCredits = round2(
    state.transactions
      .filter((tx) => tx.type === 'CREDIT' && tx.status === 'Success')
      .reduce((sum, tx) => sum + tx.amount, 0)
  );
  const totalDebits = round2(
    state.transactions
      .filter((tx) => tx.type === 'DEBIT' && tx.status === 'Success')
      .reduce((sum, tx) => sum + tx.amount, 0)
  );

  return {
    totalNetWorth,
    walletBalance: round2(state.walletBalance),
    activeBotCapital,
    activeInvestmentCapital,
    activeCopyCapital,
    selfTradingBalance,
    instrumentsValue,
    totalProfitEarned,
    totalCredits,
    totalDebits,
    netCashFlow: round2(totalCredits - totalDebits),
  };
}

export function calculateWithdrawalPreview(
  amount: number,
  gateway: PaymentGateway
): { valid: boolean; error?: string; fee: number; netPayout: number } {
  if (!Number.isFinite(amount) || amount <= 0) {
    return { valid: false, error: 'Enter a valid amount greater than zero.', fee: 0, netPayout: 0 };
  }
  if (amount < gateway.minAmount) {
    return {
      valid: false,
      error: `Minimum withdrawal for ${gateway.name} is ${formatCurrency(gateway.minAmount)}.`,
      fee: 0,
      netPayout: 0,
    };
  }
  if (amount > gateway.maxAmount) {
    return {
      valid: false,
      error: `Maximum withdrawal for ${gateway.name} is ${formatCurrency(gateway.maxAmount)}.`,
      fee: 0,
      netPayout: 0,
    };
  }
  const fee = round2((amount * gateway.feePercent) / 100);
  const netPayout = round2(amount - fee);
  return { valid: true, fee, netPayout };
}

export function processDeposit(
  state: PlatformState,
  gateway: PaymentGateway,
  amount: number
): { ok: true; state: PlatformState } | { ok: false; error: string } {
  if (!Number.isFinite(amount) || amount < gateway.minAmount) {
    return {
      ok: false,
      error: `Minimum deposit for ${gateway.name} is ${formatCurrency(gateway.minAmount)}.`,
    };
  }
  if (amount > gateway.maxAmount) {
    return {
      ok: false,
      error: `Maximum deposit for ${gateway.name} is ${formatCurrency(gateway.maxAmount)}.`,
    };
  }

  const cleanAmount = round2(amount);
  const nextBalance = round2(state.walletBalance + cleanAmount);
  const ref = makeRef('DEP');
  const id = `tx-${Date.now()}`;

  return {
    ok: true,
    state: {
      ...state,
      walletBalance: nextBalance,
      transfers: [
        {
          id: `trf-${Date.now()}`,
          reference: ref,
          kind: 'Deposit',
          gatewayId: gateway.id,
          gatewayName: gateway.name,
          amount: cleanAmount,
          fee: 0,
          netAmount: cleanAmount,
          date: nowLabel(),
          status: 'Approved',
        },
        ...state.transfers,
      ],
      transactions: [
        {
          id,
          reference: ref,
          date: nowLabel(),
          dateShort: 'Dec 17',
          description: `Deposit via ${gateway.name}`,
          type: 'CREDIT',
          amount: cleanAmount,
          balanceAfter: nextBalance,
          status: 'Success',
        },
        ...state.transactions,
      ],
    },
  };
}

export function processWithdrawal(
  state: PlatformState,
  gateway: PaymentGateway,
  amount: number,
  destinationAddress: string
): { ok: true; state: PlatformState } | { ok: false; error: string } {
  const trimmedDest = destinationAddress.trim();
  if (trimmedDest.length < 8) {
    return { ok: false, error: 'Enter a valid destination wallet address (at least 8 characters).' };
  }

  const preview = calculateWithdrawalPreview(amount, gateway);
  if (!preview.valid) {
    return { ok: false, error: preview.error ?? 'Invalid withdrawal amount.' };
  }

  const cleanAmount = round2(amount);
  if (cleanAmount > state.walletBalance) {
    return {
      ok: false,
      error: `Insufficient wallet balance (${formatCurrency(state.walletBalance)} available).`,
    };
  }

  const nextBalance = round2(state.walletBalance - cleanAmount);
  const ref = makeRef('WDR');

  return {
    ok: true,
    state: {
      ...state,
      walletBalance: nextBalance,
      transfers: [
        {
          id: `trf-${Date.now()}`,
          reference: ref,
          kind: 'Withdrawal',
          gatewayId: gateway.id,
          gatewayName: gateway.name,
          amount: cleanAmount,
          fee: preview.fee,
          netAmount: preview.netPayout,
          destination: trimmedDest,
          date: nowLabel(),
          status: 'Pending',
        },
        ...state.transfers,
      ],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          reference: ref,
          date: nowLabel(),
          dateShort: 'Dec 17',
          description: `Withdrawal request via ${gateway.name}`,
          type: 'DEBIT',
          amount: cleanAmount,
          balanceAfter: nextBalance,
          status: 'Pending',
        },
        ...state.transactions,
      ],
    },
  };
}

export function activateTradingBot(
  state: PlatformState,
  template: TradingBotTemplate,
  amount: number
): { ok: true; state: PlatformState } | { ok: false; error: string } {
  if (!Number.isFinite(amount) || amount < template.minCapital) {
    return {
      ok: false,
      error: `Minimum capital for ${template.name} is ${formatCurrency(template.minCapital)}.`,
    };
  }
  const cleanAmount = round2(amount);
  if (cleanAmount > state.walletBalance) {
    return {
      ok: false,
      error: `Insufficient wallet balance (${formatCurrency(state.walletBalance)} available). Deposit funds first.`,
    };
  }

  const nextBalance = round2(state.walletBalance - cleanAmount);
  const ref = makeRef('BOT');
  const newBot: ActiveBot = {
    id: `bot-${Date.now()}`,
    templateId: template.id,
    name: template.name,
    market: template.market,
    activeCapital: cleanAmount,
    currentProfit: 0,
    startedAt: nowLabel(),
    endDate: 'Mar 17, 2027',
    progressPercent: 1,
    tradesCount: 0,
    exchanges: template.exchanges,
    pairs: template.pairs,
    status: 'Active',
  };

  return {
    ok: true,
    state: {
      ...state,
      walletBalance: nextBalance,
      activeBots: [newBot, ...state.activeBots],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          reference: ref,
          date: nowLabel(),
          dateShort: 'Dec 17',
          description: `Trading bot activation — ${template.name}`,
          type: 'DEBIT',
          amount: cleanAmount,
          balanceAfter: nextBalance,
          status: 'Success',
        },
        ...state.transactions,
      ],
    },
  };
}

export function subscribeInvestmentPlan(
  state: PlatformState,
  plan: InvestmentPlan,
  amount: number
): { ok: true; state: PlatformState } | { ok: false; error: string } {
  if (!Number.isFinite(amount) || amount < plan.minAmount) {
    return {
      ok: false,
      error: `Minimum investment for ${plan.name} is ${formatCurrency(plan.minAmount)}.`,
    };
  }
  const cleanAmount = round2(amount);
  if (cleanAmount > state.walletBalance) {
    return {
      ok: false,
      error: `Insufficient wallet balance (${formatCurrency(state.walletBalance)} available).`,
    };
  }

  const nextBalance = round2(state.walletBalance - cleanAmount);
  const ref = makeRef('INV');
  const newInv: ActiveInvestment = {
    id: `inv-${Date.now()}`,
    planId: plan.id,
    planName: plan.name,
    sectorName: plan.sectorName,
    investedAmount: cleanAmount,
    roiPercent: plan.roiPercent,
    earnedSoFar: 0,
    termLabel: plan.termLabel,
    progressPercent: 2,
    startedAt: nowLabel(),
    nextPayout: plan.payoutCadence,
    status: 'Running',
  };

  return {
    ok: true,
    state: {
      ...state,
      walletBalance: nextBalance,
      activeInvestments: [newInv, ...state.activeInvestments],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          reference: ref,
          date: nowLabel(),
          dateShort: 'Dec 17',
          description: `Managed investment allocation — ${plan.name}`,
          type: 'DEBIT',
          amount: cleanAmount,
          balanceAfter: nextBalance,
          status: 'Success',
        },
        ...state.transactions,
      ],
    },
  };
}

export function startCopyTrade(
  state: PlatformState,
  trader: LeadTrader,
  amount: number
): { ok: true; state: PlatformState } | { ok: false; error: string } {
  if (!Number.isFinite(amount) || amount < trader.minCopyAmount) {
    return {
      ok: false,
      error: `Minimum copy allocation for ${trader.name} is ${formatCurrency(trader.minCopyAmount)}.`,
    };
  }
  const cleanAmount = round2(amount);
  if (cleanAmount > state.walletBalance) {
    return {
      ok: false,
      error: `Insufficient wallet balance (${formatCurrency(state.walletBalance)} available).`,
    };
  }

  const nextBalance = round2(state.walletBalance - cleanAmount);
  const ref = makeRef('CPY');
  const position: ActiveCopyPosition = {
    id: `cpy-${Date.now()}`,
    traderId: trader.id,
    traderName: trader.name,
    allocatedCapital: cleanAmount,
    currentProfit: 0,
    startedAt: nowLabel(),
    status: 'Active',
  };

  return {
    ok: true,
    state: {
      ...state,
      walletBalance: nextBalance,
      copyPositions: [position, ...state.copyPositions],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          reference: ref,
          date: nowLabel(),
          dateShort: 'Dec 17',
          description: `Copy trading allocation — ${trader.name}`,
          type: 'DEBIT',
          amount: cleanAmount,
          balanceAfter: nextBalance,
          status: 'Success',
        },
        ...state.transactions,
      ],
    },
  };
}

export function buyCapitalInstrument(
  state: PlatformState,
  instrument: CapitalInstrument,
  amountUsd: number
): { ok: true; state: PlatformState } | { ok: false; error: string } {
  if (!Number.isFinite(amountUsd) || amountUsd < 10) {
    return { ok: false, error: 'Minimum capital instrument order is $10.00.' };
  }
  const cleanAmount = round2(amountUsd);
  if (cleanAmount > state.walletBalance) {
    return {
      ok: false,
      error: `Insufficient wallet balance (${formatCurrency(state.walletBalance)} available).`,
    };
  }

  const shares = Number((cleanAmount / instrument.price).toFixed(4));
  const nextBalance = round2(state.walletBalance - cleanAmount);
  const ref = makeRef('EQT');

  const existing = state.instrumentHoldings.find((h) => h.instrumentId === instrument.id);
  const nextHoldings = existing
    ? state.instrumentHoldings.map((h) =>
        h.instrumentId === instrument.id
          ? {
              ...h,
              shares: Number((h.shares + shares).toFixed(4)),
              avgPrice: round2(
                (h.shares * h.avgPrice + cleanAmount) / (h.shares + shares)
              ),
            }
          : h
      )
    : [
        {
          id: `hold-${Date.now()}`,
          instrumentId: instrument.id,
          symbol: instrument.symbol,
          name: instrument.name,
          category: instrument.category,
          shares,
          avgPrice: instrument.price,
          currentPrice: instrument.price,
          purchasedAt: nowLabel(),
        },
        ...state.instrumentHoldings,
      ];

  return {
    ok: true,
    state: {
      ...state,
      walletBalance: nextBalance,
      instrumentHoldings: nextHoldings,
      transactions: [
        {
          id: `tx-${Date.now()}`,
          reference: ref,
          date: nowLabel(),
          dateShort: 'Dec 17',
          description: `Purchased ${shares} ${instrument.symbol} (${instrument.category})`,
          type: 'DEBIT',
          amount: cleanAmount,
          balanceAfter: nextBalance,
          status: 'Success',
        },
        ...state.transactions,
      ],
    },
  };
}

export function initializeTradingAccount(
  state: PlatformState,
  accountType: TradingAccountType,
  initialTransferUsd = 0
): { ok: true; state: PlatformState } | { ok: false; error: string } {
  const account = state.tradingAccounts[accountType];
  if (account.initialized) {
    return { ok: false, error: `${account.label} is already initialized.` };
  }

  if (accountType === 'forex-demo') {
    return {
      ok: true,
      state: {
        ...state,
        tradingAccounts: {
          ...state.tradingAccounts,
          [accountType]: {
            ...account,
            initialized: true,
            balance: 10000.0,
          },
        },
      },
    };
  }

  const cleanTransfer = round2(initialTransferUsd);
  if (cleanTransfer < 0) {
    return { ok: false, error: 'Transfer amount cannot be negative.' };
  }
  if (cleanTransfer > state.walletBalance) {
    return {
      ok: false,
      error: `Insufficient wallet balance (${formatCurrency(state.walletBalance)} available).`,
    };
  }

  const nextWallet = round2(state.walletBalance - cleanTransfer);
  const transactions =
    cleanTransfer > 0
      ? [
          {
            id: `tx-${Date.now()}`,
            reference: makeRef('TRD'),
            date: nowLabel(),
            dateShort: 'Dec 17',
            description: `Transfer to ${account.label}`,
            type: 'DEBIT' as TransactionType,
            amount: cleanTransfer,
            balanceAfter: nextWallet,
            status: 'Success' as TransactionStatus,
          },
          ...state.transactions,
        ]
      : state.transactions;

  return {
    ok: true,
    state: {
      ...state,
      walletBalance: nextWallet,
      tradingAccounts: {
        ...state.tradingAccounts,
        [accountType]: {
          ...account,
          initialized: true,
          balance: cleanTransfer,
        },
      },
      transactions,
    },
  };
}

export function fundTradingAccount(
  state: PlatformState,
  accountType: TradingAccountType,
  amountUsd: number
): { ok: true; state: PlatformState } | { ok: false; error: string } {
  if (accountType === 'forex-demo') {
    return {
      ok: true,
      state: {
        ...state,
        tradingAccounts: {
          ...state.tradingAccounts,
          'forex-demo': {
            ...state.tradingAccounts['forex-demo'],
            balance: round2(state.tradingAccounts['forex-demo'].balance + 5000),
          },
        },
      },
    };
  }
  if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
    return { ok: false, error: 'Enter an amount greater than zero.' };
  }
  const cleanAmount = round2(amountUsd);
  if (cleanAmount > state.walletBalance) {
    return { ok: false, error: 'Insufficient wallet balance.' };
  }
  const nextWallet = round2(state.walletBalance - cleanAmount);
  const account = state.tradingAccounts[accountType];
  return {
    ok: true,
    state: {
      ...state,
      walletBalance: nextWallet,
      tradingAccounts: {
        ...state.tradingAccounts,
        [accountType]: {
          ...account,
          balance: round2(account.balance + cleanAmount),
        },
      },
      transactions: [
        {
          id: `tx-${Date.now()}`,
          reference: makeRef('TRD'),
          date: nowLabel(),
          dateShort: 'Dec 17',
          description: `Margin transfer to ${account.label}`,
          type: 'DEBIT',
          amount: cleanAmount,
          balanceAfter: nextWallet,
          status: 'Success',
        },
        ...state.transactions,
      ],
    },
  };
}

export function placeSelfTradeOrder(
  state: PlatformState,
  params: {
    accountType: TradingAccountType;
    symbol: string;
    side: 'LONG' | 'SHORT';
    orderType: 'Market' | 'Limit';
    sizeUsd: number;
    leverage: number;
    entryPrice: number;
  }
): { ok: true; state: PlatformState } | { ok: false; error: string } {
  const account = state.tradingAccounts[params.accountType];
  if (!account.initialized) {
    return { ok: false, error: `Initialize your ${account.label} account first.` };
  }
  if (!Number.isFinite(params.sizeUsd) || params.sizeUsd < 5) {
    return { ok: false, error: 'Minimum order margin is $5.00.' };
  }
  const cleanSize = round2(params.sizeUsd);
  if (cleanSize > account.balance) {
    return {
      ok: false,
      error: `Insufficient ${account.label} balance (${formatCurrency(account.balance)} available).`,
    };
  }

  const nextAccountBalance = round2(account.balance - cleanSize);
  const position = {
    id: `pos-${Date.now()}`,
    accountType: params.accountType,
    symbol: params.symbol,
    side: params.side,
    orderType: params.orderType,
    sizeUsd: cleanSize,
    leverage: params.leverage,
    entryPrice: params.entryPrice,
    markPrice: params.entryPrice,
    pnl: 0,
    openedAt: nowLabel(),
    status: 'Open' as const,
  };

  return {
    ok: true,
    state: {
      ...state,
      tradingAccounts: {
        ...state.tradingAccounts,
        [params.accountType]: {
          ...account,
          balance: nextAccountBalance,
        },
      },
      selfTradePositions: [position, ...state.selfTradePositions],
    },
  };
}

export function closeSelfTradePosition(
  state: PlatformState,
  positionId: string
): PlatformState {
  const pos = state.selfTradePositions.find((p) => p.id === positionId);
  if (!pos || pos.status === 'Closed') {
    return state;
  }
  const account = state.tradingAccounts[pos.accountType];
  // Simulated 1.8% favorable settle on demo/paper close for clear user feedback
  const realizedPnl = pos.pnl !== 0 ? pos.pnl : round2(pos.sizeUsd * 0.018);
  const returnedCapital = round2(Math.max(0, pos.sizeUsd + realizedPnl));

  return {
    ...state,
    tradingAccounts: {
      ...state.tradingAccounts,
      [pos.accountType]: {
        ...account,
        balance: round2(account.balance + returnedCapital),
      },
    },
    selfTradePositions: state.selfTradePositions.map((p) =>
      p.id === positionId ? { ...p, status: 'Closed', pnl: realizedPnl } : p
    ),
  };
}

export function filterTransactions(
  transactions: LedgerTransaction[],
  query: string,
  typeFilter: 'ALL' | TransactionType,
  statusFilter: 'ALL' | TransactionStatus
): LedgerTransaction[] {
  const q = query.trim().toLowerCase();
  return transactions.filter((tx) => {
    if (typeFilter !== 'ALL' && tx.type !== typeFilter) return false;
    if (statusFilter !== 'ALL' && tx.status !== statusFilter) return false;
    if (!q) return true;
    return (
      tx.reference.toLowerCase().includes(q) ||
      tx.description.toLowerCase().includes(q) ||
      tx.date.toLowerCase().includes(q)
    );
  });
}

export function transactionsToCsv(transactions: LedgerTransaction[]): string {
  const header = 'Reference,Date,Description,Type,AmountUSD,BalanceAfterUSD,Status';
  const rows = transactions.map((tx) => {
    const escapedDesc = `"${tx.description.replace(/"/g, '""')}"`;
    return [
      tx.reference,
      `"${tx.date}"`,
      escapedDesc,
      tx.type,
      tx.amount.toFixed(2),
      tx.balanceAfter.toFixed(2),
      tx.status,
    ].join(',');
  });
  return [header, ...rows].join('\n');
}
