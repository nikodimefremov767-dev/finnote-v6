import { useMemo, useState } from 'react';
import {
  ACCOUNT_NAMES,
  CURRENCIES,
  type AccountId,
  type Currency,
  type Trade,
} from '@/types';
import { totalsFor } from '@/lib/finance';
import { dayKey, dayLabel } from '@/lib/dates';
import { formatRubAmount, maskedOr, currencySymbol } from '@/lib/money';
import type { CurrencyRates } from '@/lib/rates';
import { AccountsCarousel } from '@/components/AccountsCarousel';
import { TradeCard } from '@/components/TradeSheet';
import { Card, EmptyState } from '@/components/ui';
import {
  IconHistory,
  IconLightbulb,
  IconPlus,
  IconSettings,
} from '@/components/Icons';

interface Props {
  trades: Trade[];
  currency: Currency;
  rates: CurrencyRates;
  hideBalance: boolean;
  savingsGoalRub: number;
  onToggleHide: () => void;
  onAddTrade: (accountId: AccountId) => void;
  onDeleteTrade: (id: string) => void;
  onOpenIdeas: () => void;
  onOpenSettings: () => void;
  onCycleCurrency: () => void;
}

export function HomeScreen({
  trades,
  currency,
  rates,
  hideBalance,
  savingsGoalRub,
  onToggleHide,
  onAddTrade,
  onDeleteTrade,
  onOpenIdeas,
  onOpenSettings,
  onCycleCurrency,
}: Props) {
  const [slide, setSlide] = useState(0);
  const accountIds: AccountId[] = ['free', 'savings', 'circulation'];
  const activeId = accountIds[slide] ?? 'free';

  const totals = useMemo(
    () => ({
      free: totalsFor(trades, 'free'),
      savings: totalsFor(trades, 'savings'),
      circulation: totalsFor(trades, 'circulation'),
    }),
    [trades],
  );

  const recent = useMemo(
    () => trades.slice().sort((a, b) => b.createdAt - a.createdAt).slice(0, 8),
    [trades],
  );

  const grouped = useMemo(() => {
    const map = new Map<string, Trade[]>();
    for (const t of recent) {
      const key = dayKey(t.createdAt);
      const list = map.get(key);
      if (list) list.push(t);
      else map.set(key, [t]);
    }
    return Array.from(map.values());
  }, [recent]);

  const dayTotalRub = totals[activeId].netRub;

  return (
    <div className="flex flex-col gap-6 pb-28">
      <header
        className="flex items-center justify-between px-4 pb-2"
        style={{ paddingTop: 'calc(16px + var(--safe-top))' }}
      >
        <div className="flex items-center gap-2">
          <img src="/icon.svg" alt="" width={28} height={28} className="rounded-lg" />
          <div>
            <p className="text-[17px] font-semibold text-ink">FinNote</p>
            <p className="text-[12px] text-sub">Личные финансы и сделки</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCycleCurrency}
            className="press flex h-10 items-center justify-center rounded-full border border-line bg-surface px-3 text-[13px] font-semibold text-ink"
            aria-label="Сменить валюту отображения"
          >
            {currencySymbol(currency)} {currency}
          </button>
          <button
            type="button"
            onClick={onOpenIdeas}
            className="press flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-sub"
            aria-label="Предложить улучшение"
          >
            <IconLightbulb width={19} height={19} />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="press flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-sub"
            aria-label="Настройки"
          >
            <IconSettings width={19} height={19} />
          </button>
        </div>
      </header>

      <AccountsCarousel
        totals={totals}
        currency={currency}
        rates={rates}
        hideBalance={hideBalance}
        savingsGoalRub={savingsGoalRub}
        onToggleHide={onToggleHide}
        onIndexChange={setSlide}
      />

      <div className="grid grid-cols-2 gap-3 px-4">
        <Card className="p-4">
          <p className="text-[12px] font-medium text-sub">
            {ACCOUNT_NAMES[activeId]} · итог
          </p>
          <p
            className="num mt-1 text-[20px] font-bold"
            style={{ color: dayTotalRub > 0 ? 'var(--positive)' : 'var(--text)' }}
          >
            {maskedOr(hideBalance, formatRubAmount(dayTotalRub, currency, rates))}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[12px] font-medium text-sub">Операций сегодня</p>
          <p className="num mt-1 text-[20px] font-bold text-ink">
            {totals[activeId].count}
          </p>
        </Card>
      </div>

      <section className="flex flex-col gap-3 px-4 pb-20">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-semibold text-ink">Последние операции</h2>
        </div>
        {grouped.length === 0 ? (
          <Card>
            <EmptyState
              icon={<IconHistory width={24} height={24} />}
              title="Пока пусто"
              hint="Добавьте первую операцию кнопкой плюс внизу экрана"
            />
          </Card>
        ) : (
          grouped.map((list, gi) => (
            <div key={gi} className="flex flex-col gap-2">
              <p className="text-[13px] font-medium text-dim">
                {dayLabel(list[0].createdAt)}
              </p>
              {list.map((t) => (
                <TradeCard
                  key={t.id}
                  trade={t}
                  currency={currency}
                  rates={rates}
                  onDelete={onDeleteTrade}
                />
              ))}
            </div>
          ))
        )}
      </section>

      <button
        type="button"
        onClick={() => onAddTrade(activeId)}
        className="press mx-4 flex items-center justify-center gap-2 rounded-card border border-dashed border-line py-4 text-[14px] font-medium text-sub"
      >
        <IconPlus width={18} height={18} />
        Добавить операцию
      </button>
    </div>
  );
}
