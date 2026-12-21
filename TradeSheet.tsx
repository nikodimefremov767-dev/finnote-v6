import { useMemo, useRef, useState } from 'react';
import {
  ACCOUNTS,
  ACCOUNT_NAMES,
  CURRENCIES,
  type AccountId,
  type Currency,
  type Trade,
  type TradeDirection,
  type TradeDraft,
} from '@/types';
import { currencySymbol, evaluateMath, formatAmount, formatRubAmount, hasOperators } from '@/lib/money';
import { parseDateInput, toLocalDateInput } from '@/lib/dates';
import type { CurrencyRates } from '@/lib/rates';
import { fileToDataUrl } from '@/lib/image';
import { Card, PrimaryButton, Segmented, Sheet } from '@/components/ui';
import { IconCamera, IconClose, IconPlus, IconTrash } from '@/components/Icons';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (t: TradeDraft) => void;
  defaultAccountId: AccountId;
  defaultCurrency: Currency;
}

export function TradeSheet({ open, onClose, onSave, defaultAccountId, defaultCurrency }: Props) {
  const [direction, setDirection] = useState<TradeDirection>('in');
  const [accountId, setAccountId] = useState<AccountId>(defaultAccountId);
  const [rawAmount, setRawAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>(defaultCurrency);
  const [note, setNote] = useState('');
  const [occurredAt, setOccurredAt] = useState(() => Date.now());
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => evaluateMath(rawAmount), [rawAmount]);
  const valid = parsed !== null && parsed > 0;

  const reset = () => {
    setRawAmount('');
    setNote('');
    setPhoto(null);
    setError('');
    setDirection('in');
    setAccountId(defaultAccountId);
    setCurrency(defaultCurrency);
    setOccurredAt(Date.now());
  };

  const close = () => {
    onClose();
  };

  const submit = () => {
    if (!valid || parsed === null) {
      setError('Введите сумму больше нуля');
      return;
    }
    onSave({
      accountId,
      direction,
      amount: parsed,
      currency,
      note: note.trim(),
      occurredAt,
      photo,
    });
    reset();
  };

  const onPickPhoto = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      setPhoto(dataUrl);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка изображения');
    }
  };

  return (
    <Sheet
      open={open}
      title="Новая операция"
      onClose={() => {
        reset();
        close();
      }}
    >
      <div className="flex flex-col gap-5 pb-2">
        <Segmented
          value={direction}
          onChange={setDirection}
          options={[
            { value: 'in', label: 'Доход' },
            { value: 'out', label: 'Расход' },
          ]}
        />

        <div className="flex gap-2">
          {ACCOUNTS.map((a) => {
            const active = a.id === accountId;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => setAccountId(a.id)}
                className={`press flex-1 rounded-2xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-transparent bg-accent-soft'
                    : 'border-line bg-surface'
                }`}
                style={active ? { borderColor: 'var(--accent)' } : undefined}
              >
                <p className={`text-[13px] font-semibold leading-tight ${active ? 'text-ink' : 'text-sub'}`}>
                  {ACCOUNT_NAMES[a.id]}
                </p>
              </button>
            );
          })}
        </div>

        <div>
          <div className="flex items-baseline justify-between rounded-card border border-line bg-surface-alt px-4 py-4">
            <input
              type="text"
              inputMode="decimal"
              value={rawAmount}
              onChange={(e) => {
                setRawAmount(e.target.value);
                setError('');
              }}
              placeholder="0"
              className="num w-full bg-transparent text-[34px] font-bold text-ink outline-none"
              style={{ letterSpacing: '-0.02em' }}
              aria-label="Сумма"
            />
            <div className="flex shrink-0 gap-1">
              {CURRENCIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`press flex h-9 w-9 items-center justify-center rounded-full text-[16px] font-semibold ${
                    c === currency ? 'bg-accent text-accent-text' : 'bg-surface text-sub'
                  }`}
                >
                  {currencySymbol(c)}
                </button>
              ))}
            </div>
          </div>
          {hasOperators(rawAmount) && (
            <p className="num mt-2 text-[13px] text-sub">
              {parsed !== null
                ? `= ${formatAmount(parsed, currency)}`
                : 'Формула неполная — дополните выражение'}
            </p>
          )}
        </div>

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Комментарий (необязательно)"
          className="w-full rounded-2xl border border-line bg-surface-alt px-4 py-3.5 text-[15px] text-ink outline-none focus:border-accent"
        />

        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-sub">Дата операции</span>
          <input
            type="date"
            value={toLocalDateInput(occurredAt)}
            max={toLocalDateInput(Date.now())}
            onChange={(e) => {
              const parsedDate = parseDateInput(e.target.value);
              if (parsedDate !== null) setOccurredAt(parsedDate);
            }}
            className="num w-full rounded-2xl border border-line bg-surface-alt px-4 py-3 text-[15px] font-medium text-ink outline-none focus:border-accent"
          />
          {occurredAt > Date.now() && (
            <span className="text-[12px] font-medium" style={{ color: 'var(--amber)' }}>
              Запланированный расчёт — напомним в этот день
            </span>
          )}
        </label>

        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              void onPickPhoto(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {photo ? (
            <div className="relative overflow-hidden rounded-card border border-line">
              <img src={photo} alt="Фото операции" className="h-44 w-full object-cover" />
              <button
                type="button"
                onClick={() => setPhoto(null)}
                className="press absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                aria-label="Удалить фото"
              >
                <IconTrash width={16} height={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="press flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line py-4 text-[14px] font-medium text-sub"
            >
              <IconCamera width={18} height={18} />
              Прикрепить фото
            </button>
          )}
        </div>

        {error && (
          <p className="text-[13px] font-medium" style={{ color: 'var(--danger)' }}>
            {error}
          </p>
        )}

        <PrimaryButton onClick={submit} disabled={!valid}>
          <span className="inline-flex items-center gap-2">
            <IconPlus width={18} height={18} />
            Сохранить
          </span>
        </PrimaryButton>
      </div>
    </Sheet>
  );
}

export function TradeCard({
  trade,
  currency,
  rates,
  onDelete,
}: {
  trade: Trade;
  currency: Currency;
  rates: CurrencyRates;
  onDelete: (id: string) => void;
}) {
  const income = trade.direction === 'in';
  return (
    <Card className="flex items-center gap-3 p-4">
      {trade.photo ? (
        <img
          src={trade.photo}
          alt=""
          className="h-11 w-11 shrink-0 rounded-xl border border-line object-cover"
        />
      ) : (
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            income ? 'bg-accent-soft' : 'bg-surface-alt'
          }`}
          style={{ color: income ? 'var(--positive)' : 'var(--text-secondary)' }}
        >
          {income ? <IconPlus width={18} height={18} /> : <IconClose width={18} height={18} />}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium text-ink">
          {trade.note || (income ? 'Доход' : 'Расход')}
        </p>
        <p className="text-[13px] text-sub">{ACCOUNT_NAMES[trade.accountId]}</p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <p
          className="num text-[15px] font-bold"
          style={{ color: income ? 'var(--positive)' : 'var(--text)' }}
        >
          {income ? '+' : '-'}
          {formatRubAmount(trade.amountRub, currency, rates)}
        </p>
        <button
          type="button"
          onClick={() => onDelete(trade.id)}
          className="press text-dim"
          aria-label="Удалить операцию"
        >
          <IconTrash width={15} height={15} />
        </button>
      </div>
    </Card>
  );
}
