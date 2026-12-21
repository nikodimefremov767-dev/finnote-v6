import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  type AccountId,
  type AppSettings,
  type Currency,
  type Idea,
  type Trade,
  type TradeDraft,
} from '@/types';
import { convertToRub } from '@/lib/money';
import {
  FALLBACK_RATES,
  fetchCbrRates,
  readCachedRates,
  type CurrencyRates,
  type RateSource,
} from '@/lib/rates';
import { usePersistentState, genId } from '@/lib/storage';
import { applyTheme } from '@/lib/theme';
import { checkDailyReminder, checkUpcomingDueReminders } from '@/lib/notifications';
import { HomeScreen } from '@/screens/HomeScreen';
import { AnalyticsScreen } from '@/screens/AnalyticsScreen';
import { HistoryScreen } from '@/screens/HistoryScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { IdeasSheet } from '@/screens/IdeasSheet';
import { TradeSheet } from '@/components/TradeSheet';
import { SplashScreen } from '@/components/SplashScreen';
import { WelcomeScreen } from '@/screens/WelcomeScreen';
import {
  IconChart,
  IconHistory,
  IconHome,
  IconPlus,
  IconSettings,
} from '@/components/Icons';

type Tab = 'home' | 'history' | 'analytics' | 'settings';

interface RateState {
  rates: CurrencyRates;
  source: RateSource;
  settled: boolean;
}

interface LegacyTrade extends Omit<Trade, 'amountRub' | 'occurredAt'> {
  amountRub?: unknown;
  amount?: unknown;
  currency?: Currency;
  occurredAt?: unknown;
}

interface LegacySettings
  extends Omit<AppSettings, 'savingsGoalRub' | 'userName' | 'notificationsEnabled' | 'reminderTime'> {
  savingsGoalRub?: unknown;
  savingsGoal?: unknown;
  userName?: unknown;
  notificationsEnabled?: unknown;
  reminderTime?: unknown;
}

function finiteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function normalizeTrades(
  trades: Trade[],
  rates: CurrencyRates,
  fallbackCurrency: Currency,
): Trade[] {
  return trades.map((stored) => {
    const raw = stored as unknown as LegacyTrade;
    const amountRub = finiteNumber(raw.amountRub)
      ? raw.amountRub
      : finiteNumber(raw.amount)
        ? convertToRub(raw.amount, raw.currency ?? fallbackCurrency, rates)
        : 0;
    return {
      id: raw.id,
      accountId: raw.accountId,
      direction: raw.direction,
      amountRub: Math.round(amountRub * 100) / 100,
      note: raw.note,
      occurredAt: finiteNumber(raw.occurredAt) ? raw.occurredAt : raw.createdAt,
      photo: raw.photo,
      createdAt: raw.createdAt,
    };
  });
}

function normalizeSettings(settings: AppSettings, rates: CurrencyRates): AppSettings {
  const raw = settings as unknown as LegacySettings;
  const savingsGoalRub = finiteNumber(raw.savingsGoalRub)
    ? raw.savingsGoalRub
    : finiteNumber(raw.savingsGoal)
      ? convertToRub(raw.savingsGoal, raw.currency, rates)
      : 0;
  const userName = typeof raw.userName === 'string' ? raw.userName : '';
  const notificationsEnabled = raw.notificationsEnabled === true;
  const reminderTime =
    typeof raw.reminderTime === 'string' && /^\d{2}:\d{2}$/.test(raw.reminderTime)
      ? raw.reminderTime
      : '21:00';
  return {
    ...settings,
    savingsGoalRub: Math.round(savingsGoalRub * 100) / 100,
    userName,
    notificationsEnabled,
    reminderTime,
  };
}

function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [trades, setTrades] = usePersistentState<Trade[]>('finnote.trades', []);
  const [ideas, setIdeas] = usePersistentState<Idea[]>('finnote.ideas', []);
  const [settings, setSettings] = usePersistentState<AppSettings>(
    'finnote.settings',
    DEFAULT_SETTINGS,
  );
  const [rateState, setRateState] = useState<RateState>(() => {
    const cached = readCachedRates();
    return {
      rates: cached?.rates ?? FALLBACK_RATES,
      source: cached ? 'cache' : 'fallback',
      settled: Boolean(cached),
    };
  });
  const [migrationDone, setMigrationDone] = useState(false);
  const [tradeSheet, setTradeSheet] = useState<{ open: boolean; account: AccountId }>({
    open: false,
    account: 'free',
  });
  const [ideasOpen, setIdeasOpen] = useState(false);

  useEffect(() => {
    applyTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    let active = true;
    void fetchCbrRates()
      .then((stored) => {
        if (active) {
          setRateState({ rates: stored.rates, source: 'cbr', settled: true });
        }
      })
      .catch(() => {
        if (active) setRateState((state) => ({ ...state, settled: true }));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!rateState.settled || migrationDone) return;

    setTrades((list) => {
      const hasLegacy = list.some((trade) => !finiteNumber((trade as unknown as LegacyTrade).amountRub));
      return hasLegacy ? normalizeTrades(list, rateState.rates, settings.currency) : list;
    });
    setSettings((current) => normalizeSettings(current, rateState.rates));
    setMigrationDone(true);
  }, [migrationDone, rateState.rates, rateState.settled, setSettings, setTrades, settings.currency]);

  const effectiveSettings = useMemo(
    () => normalizeSettings(settings, rateState.rates),
    [rateState.rates, settings],
  );

  const displayTrades = useMemo(
    () =>
      normalizeTrades(trades, rateState.rates, effectiveSettings.currency).filter(
        (t) => t.occurredAt <= Date.now(),
      ),
    [effectiveSettings.currency, rateState.rates, trades],
  );

  const patchSettings = (patch: Partial<AppSettings>) =>
    setSettings((current) => ({ ...normalizeSettings(current, rateState.rates), ...patch }));

  const addTrade = (draft: TradeDraft) => {
    const amountRub = Math.round(convertToRub(draft.amount, draft.currency, rateState.rates) * 100) / 100;
    setTrades((list) => [
      {
        id: genId(),
        accountId: draft.accountId,
        direction: draft.direction,
        amountRub,
        note: draft.note,
        occurredAt: draft.occurredAt,
        photo: draft.photo,
        createdAt: Date.now(),
      },
      ...list,
    ]);
    setTradeSheet({ open: false, account: 'free' });
  };

  const deleteTrade = (id: string) => setTrades((list) => list.filter((t) => t.id !== id));
  const addIdea = (text: string) => setIdeas((list) => [{ id: genId(), text, createdAt: Date.now() }, ...list]);
  const deleteIdea = (id: string) => setIdeas((list) => list.filter((i) => i.id !== id));

  const currency = effectiveSettings.currency;
  const rates = rateState.rates;
  const hasUserName = effectiveSettings.userName.trim().length > 0;
  const [splashVisible, setSplashVisible] = useState(hasUserName);
  const [splashFading, setSplashFading] = useState(false);

  useEffect(() => {
    if (!hasUserName) {
      setSplashVisible(false);
      setSplashFading(false);
      return;
    }

    setSplashVisible(true);
    setSplashFading(false);
    const fadeTimer = window.setTimeout(() => setSplashFading(true), 1300);
    const hideTimer = window.setTimeout(() => setSplashVisible(false), 1600);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [hasUserName]);

  useEffect(() => {
    if (!effectiveSettings.notificationsEnabled) return;
    checkDailyReminder(effectiveSettings.reminderTime);
    checkUpcomingDueReminders(trades);
    const timer = window.setInterval(() => {
      checkDailyReminder(effectiveSettings.reminderTime);
      checkUpcomingDueReminders(trades);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [effectiveSettings.notificationsEnabled, effectiveSettings.reminderTime, trades]);

  const quickAdd = (account: AccountId) => setTradeSheet({ open: true, account });

  const tabs: { id: Tab; label: string; icon: typeof IconHome }[] = [
    { id: 'home', label: 'Главная', icon: IconHome },
    { id: 'history', label: 'История', icon: IconHistory },
    { id: 'analytics', label: 'Аналитика', icon: IconChart },
    { id: 'settings', label: 'Настройки', icon: IconSettings },
  ];

  if (!hasUserName) {
    return <WelcomeScreen onComplete={(name) => patchSettings({ userName: name })} />;
  }

  return (
    <div className="mx-auto min-h-screen max-w-md bg-bg text-ink">
      {tab === 'home' && (
        <HomeScreen
          trades={displayTrades}
          currency={currency}
          rates={rates}
          hideBalance={effectiveSettings.hideBalance}
          savingsGoalRub={effectiveSettings.savingsGoalRub}
          onToggleHide={() => patchSettings({ hideBalance: !effectiveSettings.hideBalance })}
          onAddTrade={quickAdd}
          onDeleteTrade={deleteTrade}
          onOpenIdeas={() => setIdeasOpen(true)}
          onOpenSettings={() => setTab('settings')}
          onCycleCurrency={() => {
            const order: Currency[] = ['RUB', 'USD', 'EUR', 'KZT'];
            const next = order[(order.indexOf(currency) + 1) % order.length];
            patchSettings({ currency: next });
          }}
        />
      )}

      {tab === 'history' && (
        <HistoryScreen trades={displayTrades} currency={currency} rates={rates} onDeleteTrade={deleteTrade} />
      )}

      {tab === 'analytics' && (
        <AnalyticsScreen trades={displayTrades} currency={currency} rates={rates} />
      )}

      {tab === 'settings' && (
        <SettingsScreen
          settings={effectiveSettings}
          rates={rates}
          rateSource={rateState.source}
          onSettings={patchSettings}
          ideas={ideas}
          onAddIdea={addIdea}
          onDeleteIdea={deleteIdea}
          trades={displayTrades}
          onDeleteTrade={deleteTrade}
          onOpenIdeas={() => setIdeasOpen(true)}
        />
      )}

      <button
        type="button"
        onClick={() => quickAdd('free')}
        aria-label="Добавить операцию"
        className="press fixed bottom-24 left-1/2 z-40 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full"
        style={{
          background: 'var(--accent)',
          color: 'var(--accent-text)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
        }}
      >
        <IconPlus width={26} height={26} strokeWidth={2.25} />
      </button>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t border-line"
        style={{
          background: 'color-mix(in srgb, var(--bg) 92%, transparent)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          paddingBottom: 'var(--safe-bottom)',
        }}
      >
        <div className="flex items-stretch justify-around px-2 pb-1 pt-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className="press flex w-20 flex-col items-center gap-1 rounded-xl py-1.5"
                style={{ color: active ? 'var(--accent)' : 'var(--text-secondary)' }}
              >
                <Icon width={22} height={22} />
                <span className="text-[11px] font-medium">{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <TradeSheet
        key={tradeSheet.open ? 'open' : 'closed'}
        open={tradeSheet.open}
        onClose={() => setTradeSheet((s) => ({ ...s, open: false }))}
        onSave={addTrade}
        defaultAccountId={tradeSheet.account}
        defaultCurrency={currency}
      />

      <IdeasSheet open={ideasOpen} onClose={() => setIdeasOpen(false)} onSave={addIdea} />

      {splashVisible && <SplashScreen name={effectiveSettings.userName} fading={splashFading} />}
    </div>
  );
}

export default App;
