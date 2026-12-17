export type NavSection =
  | 'dashboard'
  | 'self-trading'
  | 'bots'
  | 'copy-trading'
  | 'investments'
  | 'sectors'
  | 'instruments'
  | 'wallet'
  | 'transactions'
  | 'kyc'
  | 'referrals'
  | 'settings';

export type TradingAccountType = 'futures' | 'margin' | 'forex-live' | 'forex-demo';

export type RiskLevel = 'Conservative' | 'Balanced' | 'Growth';

export type SectorId =
  | 'real-estate'
  | 'cash-savings'
  | 'gaming-esports'
  | 'art-collectibles'
  | 'businesses-startups'
  | 'commodities'
  | 'fixed-income'
  | 'crypto-assets'
  | 'stocks-etfs';

export type TransactionType = 'CREDIT' | 'DEBIT';
export type TransactionStatus = 'Success' | 'Pending' | 'Failed';
export type PayoutStatus = 'Pending' | 'Approved' | 'Failed';

export interface TradingBotTemplate {
  id: string;
  code: string;
  name: string;
  market: 'Crypto' | 'Forex';
  dailyReturnLabel: string;
  dailyYieldRate: number;
  durationDays: number;
  durationLabel: string;
  minCapital: number;
  schedule: string[];
  exchanges: string[];
  pairs: string[];
  description: string;
  popular?: boolean;
  accent: 'emerald' | 'cyan' | 'amber';
}

export interface ActiveBot {
  id: string;
  templateId: string;
  name: string;
  market: 'Crypto' | 'Forex';
  activeCapital: number;
  currentProfit: number;
  startedAt: string;
  endDate: string;
  progressPercent: number;
  tradesCount: number;
  exchanges: string[];
  pairs: string[];
  status: 'Active' | 'Paused' | 'Completed';
}

export interface BotTradeLog {
  id: string;
  botId: string;
  pair: string;
  market: 'Crypto' | 'Forex';
  exchange: string;
  timestamp: string;
  dateKey: string;
  direction: 'LONG' | 'SHORT';
  leverage: string;
  entryAmount: number;
  profit: number;
}

export interface InvestmentPlan {
  id: string;
  name: string;
  sectorId: SectorId;
  sectorName: string;
  risk: RiskLevel;
  roiPercent: number;
  termLabel: string;
  payoutCadence: 'Hourly' | 'Daily' | 'Weekly' | 'Monthly';
  minAmount: number;
  capitalReturned: boolean;
  description: string;
  recommended?: boolean;
}

export interface ActiveInvestment {
  id: string;
  planId: string;
  planName: string;
  sectorName: string;
  investedAmount: number;
  roiPercent: number;
  earnedSoFar: number;
  termLabel: string;
  progressPercent: number;
  startedAt: string;
  nextPayout: string;
  status: 'Running' | 'Matured';
}

export interface SectorInfo {
  id: SectorId;
  name: string;
  riskProfile: RiskLevel;
  riskLevel: 'Low' | 'Medium' | 'High';
  volatility: 'Low' | 'Medium' | 'High';
  goal: string;
  summary: string;
  totalVolume: number;
  earningsPaid: number;
  activeInvestors: number;
  howItWorks: string[];
  sourcesOfReturn: { title: string; detail: string }[];
  whyInvest: string[];
  idealFor: string;
  notFor: string;
}

export interface CapitalInstrument {
  id: string;
  symbol: string;
  name: string;
  category: 'Stocks' | 'Bonds' | 'ETFs';
  price: number;
  change24h: number;
  yieldOrDividend: string;
  expenseOrRating: string;
  description: string;
}

export interface InstrumentHolding {
  id: string;
  instrumentId: string;
  symbol: string;
  name: string;
  category: 'Stocks' | 'Bonds' | 'ETFs';
  shares: number;
  avgPrice: number;
  currentPrice: number;
  purchasedAt: string;
}

export interface LeadTrader {
  id: string;
  name: string;
  handle: string;
  strategy: string;
  winRate: number;
  return30d: number;
  maxDrawdown: number;
  followers: number;
  minCopyAmount: number;
  profitSharePercent: number;
  pairs: string[];
}

export interface ActiveCopyPosition {
  id: string;
  traderId: string;
  traderName: string;
  allocatedCapital: number;
  currentProfit: number;
  startedAt: string;
  status: 'Active' | 'Stopped';
}

export interface SelfTradingAccountState {
  type: TradingAccountType;
  label: string;
  description: string;
  initialized: boolean;
  balance: number;
}

export interface SelfTradePosition {
  id: string;
  accountType: TradingAccountType;
  symbol: string;
  side: 'LONG' | 'SHORT';
  orderType: 'Market' | 'Limit';
  sizeUsd: number;
  leverage: number;
  entryPrice: number;
  markPrice: number;
  pnl: number;
  openedAt: string;
  status: 'Open' | 'Closed';
}

export interface PaymentGateway {
  id: string;
  name: string;
  network: string;
  symbol: string;
  minAmount: number;
  maxAmount: number;
  feePercent: number;
  processingTime: string;
  rateLabel: string;
}

export interface TransferRecord {
  id: string;
  reference: string;
  kind: 'Deposit' | 'Withdrawal';
  gatewayId: string;
  gatewayName: string;
  amount: number;
  fee: number;
  netAmount: number;
  destination?: string;
  date: string;
  status: PayoutStatus;
}

export interface LedgerTransaction {
  id: string;
  reference: string;
  date: string;
  dateShort: string;
  description: string;
  type: TransactionType;
  amount: number;
  balanceAfter: number;
  status: TransactionStatus;
}

export interface KycProfile {
  status: 'Verified' | 'Pending Review' | 'Unverified';
  submittedDate: string;
  fullName: string;
  dateOfBirth: string;
  phoneNumber: string;
  documentType: string;
  residentialAddress: string;
}

export interface UserProfile {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  language: string;
  referralCode: string;
}

export interface ActiveSessionItem {
  id: string;
  location: string;
  ip: string;
  device: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface PlatformState {
  walletBalance: number;
  kyc: KycProfile;
  profile: UserProfile;
  sessions: ActiveSessionItem[];
  activeBots: ActiveBot[];
  botTrades: BotTradeLog[];
  activeInvestments: ActiveInvestment[];
  instrumentHoldings: InstrumentHolding[];
  copyPositions: ActiveCopyPosition[];
  tradingAccounts: Record<TradingAccountType, SelfTradingAccountState>;
  selfTradePositions: SelfTradePosition[];
  transfers: TransferRecord[];
  transactions: LedgerTransaction[];
}
