import { useMemo, useState } from 'react';
import { type Currency, type Trade } from '@/types';
import { computeAnalytics, type Analytics } from '@/lib/finance';
import { formatRubAmount, signedRubAmount } from '@/lib/money';
import type { CurrencyRates } from '@/lib/rates';
import { Card, EmptyState, Segmented } from '@/components/ui';
import {
  IconArchive,
  IconChart,
  IconCheck,
  IconClose,
  IconTrendUp,
} from '@/components/Icons';

type Period = 'week' | 'month' | 'year' | 'all';

const PERIOD_MS: Record<Exclude<Period, 'all'>, number> = {
  week: 7 * 86_400_000,
  month: 30 * 86_400_000,
  year: 365 * 86_400_000,
};

function finiteAmount(
  valueRub: number | null,
  currency: Currency,
  rates: CurrencyRates,
  signed = false,
): string {
  if (valueRub === null || !Number.isFinite(valueRub)) {
    return signedRubAmount(0, currency, rates);
  }
  return signed ? signedRubAmount(valueRub, currency, rates) : formatRubAmount(valueRub, currency, rates);
}

function Metric({
  label,
  value,
  hint,
  color,
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  color?: string;
  icon?: React.ReactNode;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-sub">{label}</p>
        {icon && <span className="text-dim">{icon}</span>}
      </div>
      <p className="num mt-2 text-[24px] font-bold leading-tight" style={{ color: color ?? 'var(--text)' }}>
        {value}
      </p>
      {hint && <p className="num mt-1 text-[12px] text-dim">{hint}</p>}
    </Card>
  );
}

export function AnalyticsScreen({
  trades,
  currency,
  rates,
}: {
  trades: Trade[];
  currency: Currency;
  rates: CurrencyRates;
}) {
  const [period, setPeriod] = useState<Period>('month');

  const periodTrades = useMemo(() => {
    if (period === 'all') return trades;
    const from = Date.now() - PERIOD_MS[period];
    return trades.filter((t) => t.createdAt >= from);
  }, [trades, period]);

  const a: Analytics = useMemo(() => computeAnalytics(periodTrades), [periodTrades]);

  return (
    <div className="flex flex-col gap-4 pb-28 pt-6">
      <div className="px-4">
        <h1 className="text-[24px] font-bold tracking-tight text-ink">Аналитика</h1>
        <p className="pt-1 text-[14px] text-sub">Оборот и эффективность сделок</p>
      </div>

      <div className="px-4">
        <Segmented
          value={period}
          onChange={setPeriod}
          options={[
            { value: 'week', label: 'Неделя' },
            { value: 'month', label: 'Месяц' },
            { value: 'year', label: 'Год' },
            { value: 'all', label: 'Всё время' },
          ]}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 px-4">
        <Metric
          label="Доходы"
          value={finiteAmount(a.returnedRub, currency, rates)}
          hint="Сумма доходов по сделкам"
          color="var(--positive)"
          icon={<IconCheck width={18} height={18} />}
        />
        <Metric
          label="Расходы"
          value={finiteAmount(a.investedRub, currency, rates)}
          hint="Сумма расходов по сделкам"
          color="var(--negative)"
          icon={<IconArchive width={18} height={18} />}
        />
      </div>

      <Card className="mx-4 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[13px] font-medium text-sub">Чистая прибыль за период</p>
            <p
              className="num mt-1 text-[34px] font-bold leading-tight"
              style={{
                color: a.profitRub > 0 ? 'var(--positive)' : a.profitRub < 0 ? 'var(--negative)' : 'var(--text)',
                letterSpacing: '-0.02em',
              }}
            >
              {finiteAmount(a.profitRub, currency, rates, true)}
            </p>
          </div>
          <div
            className="flex h-12 w-12 items-center justify-center rounded-full"
            style={{ background: 'var(--accent-soft)', color: 'var(--amber)' }}
          >
            <IconTrendUp width={22} height={22} />
          </div>
        </div>
      </Card>

      <Card className="mx-4 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[13px] font-medium text-sub">Средства в обороте · ROI</p>
            <p
              className="num mt-1 text-[34px] font-bold leading-tight"
              style={{
                color: a.roi !== null && a.roi >= 0 ? 'var(--amber)' : 'var(--negative)',
                letterSpacing: '-0.02em',
              }}
            >
              {a.roi !== null && Number.isFinite(a.roi)
                ? `${a.roi > 0 ? '+' : ''}${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(a.roi)}%`
                : '0%'}
            </p>
          </div>
          <div
            className="flex h-12 w-12 items-center justify-center rounded-full"
            style={{ background: 'var(--accent-soft)', color: 'var(--amber)' }}
          >
            <IconChart width={22} height={22} />
          </div>
        </div>
        <p className="num mt-3 text-[13px] text-sub">
          Оборот: {formatRubAmount(a.turnoverRub, currency, rates)}
        </p>
      </Card>

      <div className="grid grid-cols-2 gap-3 px-4">
        <Metric
          label="Лучшая сделка"
          value={finiteAmount(a.bestProfitRub, currency, rates, true)}
          hint="Прибыль лучшей пары доход-расход"
          color="var(--positive)"
          icon={<IconTrendUp width={18} height={18} />}
        />
        <Metric
          label="Худшая сделка"
          value={finiteAmount(a.worstProfitRub, currency, rates, true)}
          hint="Максимальный убыток"
          color={a.worstProfitRub !== null && a.worstProfitRub < 0 ? 'var(--negative)' : 'var(--text)'}
          icon={<IconClose width={18} height={18} />}
        />
      </div>

      {!a.hasTrades && (
        <Card className="mx-4">
          <EmptyState
            icon={<IconChart width={24} height={24} />}
            title="Сделок пока нет"
            hint="Добавьте операции на счёте «В обороте», чтобы увидеть ROI и лучшую сделку"
          />
        </Card>
      )}

      <div className="grid grid-cols-3 gap-3 px-4">
        <Card className="p-4 text-center">
          <p className="num text-[20px] font-bold" style={{ color: 'var(--positive)' }}>
            {a.winCount}
          </p>
          <p className="mt-1 text-[12px] text-sub">Прибыльных</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="num text-[20px] font-bold" style={{ color: 'var(--negative)' }}>
            {a.loseCount}
          </p>
          <p className="mt-1 text-[12px] text-sub">Убыточных</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="num text-[20px] font-bold text-ink">{a.tradeCount}</p>
          <p className="mt-1 text-[12px] text-sub">Всего</p>
        </Card>
      </div>
    </div>
  );
}
