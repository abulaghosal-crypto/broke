import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOT_TEMPLATES,
  CAPITAL_INSTRUMENTS,
  INVESTMENT_PLANS,
  LEAD_TRADERS,
  PAYMENT_GATEWAYS,
  createInitialPlatformState,
} from '../data/catalog';
import {
  activateTradingBot,
  buyCapitalInstrument,
  calculateWithdrawalPreview,
  closeSelfTradePosition,
  computePortfolioSummary,
  filterTransactions,
  initializeTradingAccount,
  placeSelfTradeOrder,
  processDeposit,
  processWithdrawal,
  startCopyTrade,
  subscribeInvestmentPlan,
  transactionsToCsv,
} from './tradingEngine';

test('computePortfolioSummary calculates seed net worth and totals accurately', () => {
  const state = createInitialPlatformState();
  const summary = computePortfolioSummary(state);

  assert.equal(summary.walletBalance, 44.24);
  assert.equal(summary.activeBotCapital, 660.0);
  assert.equal(summary.totalNetWorth, 704.24);
  assert.equal(summary.totalProfitEarned, 44.23);
  assert.equal(summary.totalCredits, 704.24);
  assert.equal(summary.totalDebits, 660.0);
  assert.equal(summary.netCashFlow, 44.24);
});

test('processDeposit validates minimum and updates wallet + ledger', () => {
  const state = createInitialPlatformState();
  const usdt = PAYMENT_GATEWAYS[0];

  const tooLow = processDeposit(state, usdt, 2);
  assert.equal(tooLow.ok, false);

  const okRes = processDeposit(state, usdt, 500);
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(okRes.state.walletBalance, 544.24);
    assert.equal(okRes.state.transactions[0].type, 'CREDIT');
    assert.equal(okRes.state.transactions[0].amount, 500);
  }
});

test('calculateWithdrawalPreview and processWithdrawal enforce fee and balance checks', () => {
  const state = createInitialPlatformState();
  const usdt = PAYMENT_GATEWAYS[0];

  const preview = calculateWithdrawalPreview(100, usdt);
  assert.equal(preview.valid, true);
  assert.equal(preview.fee, 1.5);
  assert.equal(preview.netPayout, 98.5);

  const badDest = processWithdrawal(state, usdt, 20, 'abc');
  assert.equal(badDest.ok, false);

  const overBalance = processWithdrawal(state, usdt, 200, 'TXyz987654321');
  assert.equal(overBalance.ok, false);

  const valid = processWithdrawal(state, usdt, 20, 'TXyz987654321');
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.state.walletBalance, 24.24);
    assert.equal(valid.state.transfers[0].status, 'Pending');
    assert.equal(valid.state.transfers[0].netAmount, 19.7);
  }
});

test('activateTradingBot, subscribeInvestmentPlan, startCopyTrade, and buyCapitalInstrument deduct balance and add holdings', () => {
  let state = createInitialPlatformState();
  const usdt = PAYMENT_GATEWAYS[0];
  const dep = processDeposit(state, usdt, 2000);
  assert.equal(dep.ok, true);
  if (!dep.ok) return;
  state = dep.state;

  const botRes = activateTradingBot(state, BOT_TEMPLATES[0], 500);
  assert.equal(botRes.ok, true);
  if (!botRes.ok) return;
  state = botRes.state;
  assert.equal(state.activeBots.length, 2);

  const invRes = subscribeInvestmentPlan(state, INVESTMENT_PLANS[0], 250);
  assert.equal(invRes.ok, true);
  if (!invRes.ok) return;
  state = invRes.state;
  assert.equal(state.activeInvestments.length, 1);

  const copyRes = startCopyTrade(state, LEAD_TRADERS[0], 150);
  assert.equal(copyRes.ok, true);
  if (!copyRes.ok) return;
  state = copyRes.state;
  assert.equal(state.copyPositions.length, 1);

  const eqRes = buyCapitalInstrument(state, CAPITAL_INSTRUMENTS[0], 300);
  assert.equal(eqRes.ok, true);
  if (!eqRes.ok) return;
  state = eqRes.state;
  assert.equal(state.instrumentHoldings.length, 1);
  assert.equal(state.walletBalance, 844.24);
});

test('self trading account initialization, order execution, and position close work end-to-end', () => {
  let state = createInitialPlatformState();
  const demoInit = initializeTradingAccount(state, 'forex-demo', 0);
  assert.equal(demoInit.ok, true);
  if (!demoInit.ok) return;
  state = demoInit.state;
  assert.equal(state.tradingAccounts['forex-demo'].balance, 10000);

  const orderRes = placeSelfTradeOrder(state, {
    accountType: 'forex-demo',
    symbol: 'EUR/USD',
    side: 'LONG',
    orderType: 'Market',
    sizeUsd: 1000,
    leverage: 10,
    entryPrice: 1.0542,
  });
  assert.equal(orderRes.ok, true);
  if (!orderRes.ok) return;
  state = orderRes.state;
  assert.equal(state.tradingAccounts['forex-demo'].balance, 9000);
  assert.equal(state.selfTradePositions.length, 1);

  state = closeSelfTradePosition(state, state.selfTradePositions[0].id);
  assert.equal(state.selfTradePositions[0].status, 'Closed');
  assert.equal(state.tradingAccounts['forex-demo'].balance, 10018);
});

test('filterTransactions and transactionsToCsv output accurate filtered data', () => {
  const state = createInitialPlatformState();
  const debits = filterTransactions(state.transactions, '', 'DEBIT', 'ALL');
  assert.equal(debits.length, 1);
  assert.equal(debits[0].reference, 'A36...468');

  const csv = transactionsToCsv(debits);
  assert.match(csv, /^Reference,Date,Description,Type,AmountUSD,BalanceAfterUSD,Status/);
  assert.match(csv, /A36\.\.\.468/);
});
