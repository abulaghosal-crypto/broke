import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Bot,
  Briefcase,
  CandlestickChart,
  Copy,
  Layers,
  LayoutDashboard,
  Menu,
  PieChart,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { createInitialPlatformState } from './data/catalog';
import {
  CapitalInstrument,
  InvestmentPlan,
  LeadTrader,
  NavSection,
  PaymentGateway,
  PlatformState,
  TradingAccountType,
  TradingBotTemplate,
  UserProfile,
} from './types/platform';
import {
  activateTradingBot,
  buyCapitalInstrument,
  closeSelfTradePosition,
  formatCurrency,
  fundTradingAccount,
  initializeTradingAccount,
  placeSelfTradeOrder,
  processDeposit,
  processWithdrawal,
  startCopyTrade,
  subscribeInvestmentPlan,
} from './utils/tradingEngine';
import { FortoraLogo } from './components/BrandAndIcons';
import { DashboardView } from './components/DashboardView';
import { SelfTradingView } from './components/SelfTradingView';
import { TradingBotsView } from './components/TradingBotsView';
import { CopyTradingView } from './components/CopyTradingView';
import { InvestmentsView } from './components/InvestmentsView';
import { SectorsView } from './components/SectorsView';
import { InstrumentsView } from './components/InstrumentsView';
import { WalletView } from './components/WalletView';
import { TransactionsView } from './components/TransactionsView';
import { KycView, ReferralsView, SettingsView } from './components/AccountViews';

const STORAGE_KEY = 'fortora_avex_trade_v1';

interface NavGroup {
  label: string;
  items: { id: NavSection; label: string; icon: typeof LayoutDashboard }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Trade & Automate',
    items: [
      { id: 'self-trading', label: 'Self Trading', icon: CandlestickChart },
      { id: 'bots', label: 'AI Trading Bots', icon: Bot },
      { id: 'copy-trading', label: 'Copy Trading', icon: Copy },
    ],
  },
  {
    label: 'Invest & Markets',
    items: [
      { id: 'investments', label: 'Managed Plans', icon: Briefcase },
      { id: 'sectors', label: 'Sectors', icon: PieChart },
      { id: 'instruments', label: 'Stocks & ETFs', icon: Layers },
    ],
  },
  {
    label: 'Funds & Ledger',
    items: [
      { id: 'wallet', label: 'Deposits & Payouts', icon: Wallet },
      { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
    ],
  },
  {
    label: 'Account',
    items: [
      { id: 'kyc', label: 'Identity (KYC)', icon: ShieldCheck },
      { id: 'referrals', label: 'Referrals', icon: Users },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const SECTION_TITLES: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Overview',
    subtitle: 'Unified portfolio, active strategies, and recent cashflow',
  },
  'self-trading': {
    title: 'Self Trading',
    subtitle: 'Direct Futures, Margin, and Forex execution terminal',
  },
  bots: {
    title: 'AI Trading Bots',
    subtitle: 'Automated strategies, runtime performance, and trade logs',
  },
  'copy-trading': {
    title: 'Copy Trading',
    subtitle: 'Mirror verified lead traders with transparent risk metrics',
  },
  investments: {
    title: 'Managed Investments',
    subtitle: 'Curated yield plans across risk profiles and payout schedules',
  },
  sectors: {
    title: 'Investment Sectors',
    subtitle: 'Explore asset classes, return drivers, and recommended plans',
  },
  instruments: {
    title: 'Capital Instruments',
    subtitle: 'Direct allocations in global Stocks, Bonds, and ETFs',
  },
  wallet: {
    title: 'Deposits & Payouts',
    subtitle: 'Instant gateway funding, withdrawals, and transfer history',
  },
  transactions: {
    title: 'Transactions Ledger',
    subtitle: 'Complete audit trail with search, filtering, and CSV export',
  },
  kyc: {
    title: 'Identity Verification',
    subtitle: 'Compliance review and account verification status',
  },
  referrals: {
    title: 'Referrals',
    subtitle: 'Partner commission tiers and referral network tracking',
  },
  settings: {
    title: 'Account Settings',
    subtitle: 'Profile details, security preferences, and active sessions',
  },
};

function loadInitialState(): PlatformState {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reset') === '1') {
      const fresh = createInitialPlatformState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PlatformState;
    }
  } catch {
    // Fallback to clean seed state
  }
  return createInitialPlatformState();
}

export default function App() {
  const [state, setState] = useState<PlatformState>(loadInitialState);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [walletInitialTab, setWalletInitialTab] = useState<'deposit' | 'withdraw' | 'history'>(
    'deposit'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const navigateTo = (section: NavSection, subTab?: string) => {
    if (section === 'wallet' && (subTab === 'deposit' || subTab === 'withdraw' || subTab === 'history')) {
      setWalletInitialTab(subTab);
    }
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeposit = (gateway: PaymentGateway, amount: number): string | null => {
    const res = processDeposit(state, gateway, amount);
    if (!res.ok) return res.error;
    setState(res.state);
    return null;
  };

  const handleWithdraw = (
    gateway: PaymentGateway,
    amount: number,
    destination: string
  ): string | null => {
    const res = processWithdrawal(state, gateway, amount, destination);
    if (!res.ok) return res.error;
    setState(res.state);
    return null;
  };

  const handleActivateBot = (template: TradingBotTemplate, amount: number): string | null => {
    const res = activateTradingBot(state, template, amount);
    if (!res.ok) return res.error;
    setState(res.state);
    return null;
  };

  const handleSubscribePlan = (plan: InvestmentPlan, amount: number): string | null => {
    const res = subscribeInvestmentPlan(state, plan, amount);
    if (!res.ok) return res.error;
    setState(res.state);
    return null;
  };

  const handleStartCopy = (trader: LeadTrader, amount: number): string | null => {
    const res = startCopyTrade(state, trader, amount);
    if (!res.ok) return res.error;
    setState(res.state);
    return null;
  };

  const handleBuyInstrument = (instrument: CapitalInstrument, amountUsd: number): string | null => {
    const res = buyCapitalInstrument(state, instrument, amountUsd);
    if (!res.ok) return res.error;
    setState(res.state);
    return null;
  };

  const handleInitTradingAccount = (type: TradingAccountType, transferUsd: number): string | null => {
    const res = initializeTradingAccount(state, type, transferUsd);
    if (!res.ok) return res.error;
    setState(res.state);
    return null;
  };

  const handleFundTradingAccount = (type: TradingAccountType, amountUsd: number): string | null => {
    const res = fundTradingAccount(state, type, amountUsd);
    if (!res.ok) return res.error;
    setState(res.state);
    return null;
  };

  const handlePlaceSelfTradeOrder = (params: {
    accountType: TradingAccountType;
    symbol: string;
    side: 'LONG' | 'SHORT';
    orderType: 'Market' | 'Limit';
    sizeUsd: number;
    leverage: number;
    entryPrice: number;
  }): string | null => {
    const res = placeSelfTradeOrder(state, params);
    if (!res.ok) return res.error;
    setState(res.state);
    return null;
  };

  const handleClosePosition = (positionId: string) => {
    setState((prev) => closeSelfTradePosition(prev, positionId));
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
  };

  const handleRevokeOtherSessions = () => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.isCurrent),
    }));
  };

  const handleResetDemo = () => {
    const fresh = createInitialPlatformState();
    setState(fresh);
  };

  const headerMeta = SECTION_TITLES[activeSection];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0E131F] border-r border-slate-800/90">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-slate-800/90 px-5">
          <FortoraLogo />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="space-y-5 px-3 py-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[11px] font-medium text-slate-500">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => navigateTo(item.id)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20'
                            : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* User Footer Card */}
      <div className="border-t border-slate-800/90 p-3">
        <button
          type="button"
          onClick={() => navigateTo('settings')}
          className="flex w-full items-center gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-slate-800/70"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white shrink-0">
            {state.profile.firstName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {state.profile.firstName} {state.profile.lastName}
            </p>
            <p className="truncate text-[11px] text-slate-400">{state.profile.email}</p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0B0F19] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 max-w-[80vw] overflow-y-auto">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean Workspace Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-800/90 bg-[#0B0F19]/95 px-4 backdrop-blur sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-white sm:text-lg">
                {headerMeta.title}
              </h1>
              <p className="hidden truncate text-xs text-slate-400 sm:block">
                {headerMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden text-right sm:block">
              <p className="text-[11px] text-slate-400">Wallet</p>
              <p className="font-mono text-sm font-semibold text-white tabular-nums">
                {formatCurrency(state.walletBalance)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('wallet', 'deposit')}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              Deposit Funds
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {activeSection === 'dashboard' && (
            <DashboardView state={state} onNavigate={navigateTo} />
          )}
          {activeSection === 'self-trading' && (
            <SelfTradingView
              state={state}
              onInitializeAccount={handleInitTradingAccount}
              onFundAccount={handleFundTradingAccount}
              onPlaceOrder={handlePlaceSelfTradeOrder}
              onClosePosition={handleClosePosition}
              onNavigateWallet={() => navigateTo('wallet', 'deposit')}
            />
          )}
          {activeSection === 'bots' && (
            <TradingBotsView
              state={state}
              onActivateBot={handleActivateBot}
              onNavigateDeposit={() => navigateTo('wallet', 'deposit')}
            />
          )}
          {activeSection === 'copy-trading' && (
            <CopyTradingView state={state} onStartCopy={handleStartCopy} />
          )}
          {activeSection === 'investments' && (
            <InvestmentsView state={state} onSubscribePlan={handleSubscribePlan} />
          )}
          {activeSection === 'sectors' && (
            <SectorsView
              state={state}
              onSubscribePlan={handleSubscribePlan}
              onNavigateMarketplace={() => navigateTo('investments')}
            />
          )}
          {activeSection === 'instruments' && (
            <InstrumentsView state={state} onBuyInstrument={handleBuyInstrument} />
          )}
          {activeSection === 'wallet' && (
            <WalletView
              state={state}
              initialTab={walletInitialTab}
              onDeposit={handleDeposit}
              onWithdraw={handleWithdraw}
            />
          )}
          {activeSection === 'transactions' && <TransactionsView state={state} />}
          {activeSection === 'kyc' && (
            <KycView state={state} onGoDashboard={() => navigateTo('dashboard')} />
          )}
          {activeSection === 'referrals' && <ReferralsView state={state} />}
          {activeSection === 'settings' && (
            <SettingsView
              state={state}
              onUpdateProfile={handleUpdateProfile}
              onRevokeOtherSessions={handleRevokeOtherSessions}
              onResetDemo={handleResetDemo}
            />
          )}
        </main>

        <footer className="border-t border-slate-800/80 px-4 py-4 text-center text-xs text-slate-500 sm:px-8">
          © 2026 Fortora Avex Trade. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
