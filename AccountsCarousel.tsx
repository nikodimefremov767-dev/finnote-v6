import { useRef, useState } from 'react';
import { ACCOUNTS, type AccountId, type Currency } from '@/types';
import { formatRubAmount, maskedOr } from '@/lib/money';
import type { CurrencyRates } from '@/lib/rates';
import type { AccountTotals } from '@/lib/finance';
import {
  IconCycle,
  IconEye,
  IconEyeOff,
  IconPiggy,
  IconWallet,
} from '@/components/Icons';

const ICONS = {
  free: IconWallet,
  savings: IconPiggy,
  circulation: IconCycle,
} as const;

interface Props {
  totals: Record<AccountId, AccountTotals>;
  currency: Currency;
  rates: CurrencyRates;
  hideBalance: boolean;
  savingsGoalRub: number;
  onToggleHide: () => void;
  onIndexChange: (i: number) => void;
}

export function AccountsCarousel({
  totals,
  currency,
  rates,
  hideBalance,
  savingsGoalRub,
  onToggleHide,
  onIndexChange,
}: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const goTo = (i: number) => {
    const el = scroller.current;
    if (!el) return;
    const child = el.children[i] as HTMLElement | undefined;
    if (child) el.scrollTo({ left: child.offsetLeft - el.offsetLeft, behavior: 'smooth' });
  };

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const children = Array.from(el.children) as HTMLElement[];
    const center = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    children.forEach((c, i) => {
      const d = Math.abs(c.offsetLeft - el.offsetLeft + c.clientWidth / 2 - center);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    if (best !== index) {
      setIndex(best);
      onIndexChange(best);
    }
  };

  const goalProgress =
    savingsGoalRub > 0 ? Math.min(1, Math.max(0, totals.savings.netRub / savingsGoalRub)) : null;

  return (
    <div>
      <div
        ref={scroller}
        onScroll={onScroll}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1"
        style={{ scrollBehavior: 'smooth' }}
      >
        {ACCOUNTS.map((a, ai) => {
          const Icon = ICONS[a.id];
          const t = totals[a.id];
          const active = ai === index;
          const net = maskedOr(hideBalance, formatRubAmount(t.netRub, currency, rates));
          return (
            <div key={a.id} className="w-[calc(100%-64px)] shrink-0 snap-center">
              <div
                className="rounded-card border p-6"
                style={{
                  background: '#1E1E24',
                  borderColor: active ? 'var(--accent)' : '#32323A',
                  boxShadow: active
                    ? '0 8px 28px rgba(255, 221, 45, 0.10)'
                    : '0 2px 6px rgba(0,0,0,0.35)',
                  transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-alt text-sub">
                    <Icon width={22} height={22} />
                  </div>
                  <button
                    type="button"
                    onClick={onToggleHide}
                    className="press flex h-9 w-9 items-center justify-center rounded-full bg-surface-alt text-sub"
                    aria-label={hideBalance ? 'Показать баланс' : 'Скрыть баланс'}
                  >
                    {hideBalance ? <IconEyeOff width={17} height={17} /> : <IconEye width={17} height={17} />}
                  </button>
                </div>
                <p className="mt-5 text-[15px] font-medium text-sub">{a.name}</p>
                <p
                  className="num mt-2 text-[40px] font-bold leading-none text-white"
                  style={{ letterSpacing: '-0.02em' }}
                >
                  {net}
                </p>
                <p className="num mt-4 text-[13px] text-dim">
                  {hideBalance
                    ? '••••'
                    : `+${formatRubAmount(t.inflowRub, currency, rates)} · -${formatRubAmount(t.outflowRub, currency, rates)}`}
                </p>
                {a.id === 'savings' && goalProgress !== null && (
                  <div className="mt-5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-alt">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.round(goalProgress * 100)}%`, background: 'var(--accent)' }}
                      />
                    </div>
                    <p className="num mt-2.5 text-[12px] text-sub">
                      Цель: {maskedOr(hideBalance, formatRubAmount(savingsGoalRub, currency, rates))} · {Math.round(goalProgress * 100)}%
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex justify-center gap-1.5">
        {ACCOUNTS.map((a, i) => (
          <button
            key={a.id}
            type="button"
            onClick={() => goTo(i)}
            aria-label={a.name}
            className="h-1.5 rounded-full transition-all duration-300"
            style={{
              width: i === index ? 20 : 6,
              background: i === index ? 'var(--accent)' : 'var(--surface-alt)',
            }}
          />
        ))}
      </div>
    </div>
  );
}
