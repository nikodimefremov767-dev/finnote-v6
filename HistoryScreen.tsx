import { useMemo, useState } from 'react';
import { type AccountId, type Currency, type Trade } from '@/types';
import { dayLabel, monthTitle } from '@/lib/dates';
import type { CurrencyRates } from '@/lib/rates';
import { signedRubAmount } from '@/lib/money';
import { Card, EmptyState, Segmented } from '@/components/ui';
import { TradeCard } from '@/components/TradeSheet';
import { IconHistory } from '@/components/Icons';

type ViewMode = 'list' | 'calendar';

interface DayCell {
  ts: number;
  inMonth: boolean;
  trades: Trade[];
}

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function HistoryScreen({
  trades,
  currency,
  rates,
  onDeleteTrade,
}: {
  trades: Trade[];
  currency: Currency;
  rates: CurrencyRates;
  onDeleteTrade: (id: string) => void;
}) {
  const [mode, setMode] = useState<ViewMode>('list');
  const [filter, setFilter] = useState<'all' | AccountId>('all');
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  });
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const list = filter === 'all' ? trades : trades.filter((t) => t.accountId === filter);
    return list.filter((t) => t.occurredAt <= Date.now()).slice().sort((a, b) => b.occurredAt - a.occurredAt);
  }, [trades, filter]);

  const grouped = useMemo(() => {
    const map = new Map<string, Trade[]>();
    for (const t of filtered) {
      const key = new Date(t.occurredAt).toDateString();
      const list = map.get(key);
      if (list) list.push(t);
      else map.set(key, [t]);
    }
    return Array.from(map.values());
  }, [filtered]);

  const byDay = useMemo(() => {
    const map = new Map<number, { trades: Trade[]; incomeRub: number; expenseRub: number }>();
    for (const t of filtered) {
      const key = startOfDay(t.occurredAt);
      const entry = map.get(key) ?? { trades: [], incomeRub: 0, expenseRub: 0 };
      entry.trades.push(t);
      if (t.direction === 'in') entry.incomeRub += t.amountRub;
      else entry.expenseRub += t.amountRub;
      map.set(key, entry);
    }
    return map;
  }, [filtered]);

  const cells = useMemo<DayCell[]>(() => {
    const first = new Date(month);
    const shift = (first.getDay() + 6) % 7; // Monday first
    const gridStart = startOfDay(month) - shift * 86_400_000;
    const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const total = Math.ceil((shift + daysInMonth) / 7) * 7;
    return Array.from({ length: total }, (_, i) => {
      const ts = gridStart + i * 86_400_000;
      return { ts, inMonth: new Date(ts).getMonth() === first.getMonth(), trades: byDay.get(ts)?.trades ?? [] };
    });
  }, [month, byDay]);

  const selected = selectedDay !== null ? byDay.get(selectedDay) : undefined;
  const monthTrades = useMemo(
    () => filtered.filter((t) => new Date(t.occurredAt).getMonth() === new Date(month).getMonth() && new Date(t.occurredAt).getFullYear() === new Date(month).getFullYear()),
    [filtered, month],
  );

  const shiftMonth = (delta: number) => {
    const d = new Date(month);
    setMonth(new Date(d.getFullYear(), d.getMonth() + delta, 1).getTime());
    setSelectedDay(null);
  };

  return (
    <div className="flex flex-col gap-4 pb-28 pt-6">
      <div className="px-4">
        <h1 className="text-[24px] font-bold tracking-tight text-ink">История</h1>
        <p className="pt-1 text-[14px] text-sub">Все операции по счетам</p>
      </div>

      <div className="px-4">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { value: 'list', label: 'Список' },
            { value: 'calendar', label: 'Календарь' },
          ]}
        />
      </div>

      <div className="px-4">
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'Все' },
            { value: 'free', label: 'Свободные' },
            { value: 'savings', label: 'Копилка' },
            { value: 'circulation', label: 'В обороте' },
          ]}
        />
      </div>

      {mode === 'calendar' ? (
        <>
          <div className="flex items-center justify-between px-4">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="press flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-sub"
              aria-label="Предыдущий месяц"
            >
              ‹
            </button>
            <p className="text-[16px] font-semibold text-ink">{monthTitle(new Date(month))}</p>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="press flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-sub"
              aria-label="Следующий месяц"
            >
              ›
            </button>
          </div>

          <Card className="mx-4 p-3">
            <div className="grid grid-cols-7 gap-1">
              {WEEKDAYS.map((d) => (
                <p key={d} className="pb-1 text-center text-[11px] font-medium text-dim">
                  {d}
                </p>
              ))}
              {cells.map((cell) => {
                const entry = byDay.get(cell.ts);
                const hasIncome = Boolean(entry?.incomeRub);
                const hasExpense = Boolean(entry?.expenseRub);
                const isCirculation = cell.trades.some((t) => t.accountId === 'circulation');
                const isSelected = selectedDay === cell.ts;
                return (
                  <button
                    key={cell.ts}
                    type="button"
                    onClick={() => setSelectedDay(isSelected ? null : cell.ts)}
                    className={`press flex h-12 flex-col items-center justify-center rounded-xl border ${
                      isSelected ? 'border-accent' : cell.inMonth ? 'border-line' : 'border-transparent opacity-35'
                    }`}
                    style={{ background: isSelected ? 'var(--accent-soft)' : 'transparent' }}
                  >
                    <span className={`num text-[13px] font-semibold ${cell.inMonth ? 'text-ink' : 'text-dim'}`}>
                      {new Date(cell.ts).getDate()}
                    </span>
                    {(hasIncome || hasExpense || isCirculation) && (
                      <span className="mt-0.5 flex gap-0.5">
                        {hasIncome && <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--positive)' }} />}
                        {hasExpense && <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--negative)' }} />}
                        {isCirculation && <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--accent)' }} />}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 px-1 text-[11px] text-dim">
              Зелёный — доходы, красный — расходы, жёлтый — расчёты в обороте
            </p>
          </Card>

          {selectedDay !== null && (
            <div className="flex flex-col gap-2 px-4">
              <p className="text-[13px] font-medium text-dim">{dayLabel(selectedDay)}</p>
              {selected && selected.trades.length > 0 ? (
                <>
                  <Card className="flex items-center justify-between p-4">
                    <p className="text-[13px] font-medium text-sub">Итог за день</p>
                    <p
                      className="num text-[16px] font-bold"
                      style={{
                        color:
                          selected.incomeRub - selected.expenseRub > 0
                            ? 'var(--positive)'
                            : selected.incomeRub - selected.expenseRub < 0
                              ? 'var(--negative)'
                              : 'var(--text)',
                      }}
                    >
                      {signedRubAmount(selected.incomeRub - selected.expenseRub, currency, rates)}
                    </p>
                  </Card>
                  {selected.trades.map((t) => (
                    <TradeCard key={t.id} trade={t} currency={currency} rates={rates} onDelete={onDeleteTrade} />
                  ))}
                </>
              ) : (
                <Card>
                  <EmptyState
                    icon={<IconHistory width={24} height={24} />}
                    title="Операций нет"
                    hint="В этот день операций не было"
                  />
                </Card>
              )}
            </div>
          )}

          {selectedDay === null && monthTrades.length === 0 && (
            <Card className="mx-4">
              <EmptyState
                icon={<IconHistory width={24} height={24} />}
                title="Ничего нет"
                hint="В этом месяце операций ещё не было"
              />
            </Card>
          )}
        </>
      ) : grouped.length === 0 ? (
        <Card className="mx-4">
          <EmptyState
            icon={<IconHistory width={24} height={24} />}
            title="Ничего нет"
            hint="По этому фильтру операций ещё не было"
          />
        </Card>
      ) : (
        grouped.map((list, gi) => (
          <div key={gi} className="flex flex-col gap-2 px-4">
            <p className="text-[13px] font-medium text-dim">{dayLabel(list[0].occurredAt)}</p>
            {list.map((t) => (
              <div key={t.id}>
                <TradeCard trade={t} currency={currency} rates={rates} onDelete={onDeleteTrade} />
                <p className="num mt-0.5 text-right text-[11px] text-dim">
                  {new Date(t.occurredAt).toLocaleTimeString('ru-RU', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            ))}
          </div>
        ))
      )}

      <p className="px-4 text-center text-[12px] text-dim">
        Валюта отображения: {currency}
      </p>
    </div>
  );
}
