import { useEffect, useRef, useState } from 'react';
import {
  CURRENCIES,
  type AppSettings,
  type Currency,
  type Idea,
  type ThemeId,
  type Trade,
} from '@/types';
import { APP_VERSION } from '@/types';
import { THEMES } from '@/lib/theme';
import { convertFromRub, convertToRub, evaluateMath, formatAmount } from '@/lib/money';
import { formatRate, type CurrencyRates, type RateSource } from '@/lib/rates';
import { enableNotifications, supportsNotifications } from '@/lib/notifications';
import { Card } from '@/components/ui';
import { TradeCard } from '@/components/TradeSheet';
import { IconCheck, IconLightbulb, IconTrash } from '@/components/Icons';

interface Props {
  settings: AppSettings;
  rates: CurrencyRates;
  rateSource: RateSource;
  onSettings: (patch: Partial<AppSettings>) => void;
  ideas: Idea[];
  onAddIdea: (text: string) => void;
  onDeleteIdea: (id: string) => void;
  trades: Trade[];
  onDeleteTrade: (id: string) => void;
  onOpenIdeas: () => void;
}

function editableAmount(valueRub: number, currency: Currency, rates: CurrencyRates): string {
  const value = convertFromRub(valueRub, currency, rates);
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
    useGrouping: false,
  }).format(Number.isFinite(value) ? value : 0);
}

export function SettingsScreen({
  settings,
  rates,
  rateSource,
  onSettings,
  ideas,
  onAddIdea,
  onDeleteIdea,
  trades,
  onDeleteTrade,
  onOpenIdeas,
}: Props) {
  const [goalRaw, setGoalRaw] = useState(() => editableAmount(settings.savingsGoalRub, settings.currency, rates));
  const [editingGoal, setEditingGoal] = useState(false);
  const [exportMsg, setExportMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editingGoal) setGoalRaw(editableAmount(settings.savingsGoalRub, settings.currency, rates));
  }, [editingGoal, rates, settings.currency, settings.savingsGoalRub]);

  const goalParsed = evaluateMath(goalRaw);

  const saveGoal = () => {
    setEditingGoal(false);
    if (goalRaw.trim() === '') {
      onSettings({ savingsGoalRub: 0 });
      return;
    }
    if (goalParsed !== null && goalParsed >= 0) {
      const savingsGoalRub = Math.round(convertToRub(goalParsed, settings.currency, rates) * 100) / 100;
      onSettings({ savingsGoalRub });
    }
  };

  const exportData = () => {
    const payload = JSON.stringify(
      { version: APP_VERSION, exportedAt: Date.now(), settings, trades, ideas },
      null,
      2,
    );
    void navigator.clipboard?.writeText(payload).then(
      () => setExportMsg('Данные скопированы в буфер обмена'),
      () => setExportMsg('Не удалось скопировать данные'),
    );
    window.setTimeout(() => setExportMsg(''), 2500);
  };

  const importData = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text) as {
        settings?: AppSettings;
        trades?: Trade[];
        ideas?: Idea[];
      };
      if (Array.isArray(data.trades) && Array.isArray(data.ideas)) {
        window.localStorage.setItem('finnote.trades', JSON.stringify(data.trades));
        window.localStorage.setItem('finnote.ideas', JSON.stringify(data.ideas));
        if (data.settings) window.localStorage.setItem('finnote.settings', JSON.stringify(data.settings));
        window.location.reload();
      } else {
        setExportMsg('Файл не похож на резервную копию FinNote');
        window.setTimeout(() => setExportMsg(''), 2500);
      }
    } catch {
      setExportMsg('Не удалось прочитать файл');
      window.setTimeout(() => setExportMsg(''), 2500);
    }
  };

  const rateStatus =
    rateSource === 'cbr'
      ? 'Обновлено по данным ЦБ РФ'
      : rateSource === 'cache'
        ? 'Используется сохранённый курс ЦБ РФ'
        : 'Интернет недоступен, используются резервные значения';

  return (
    <div className="flex flex-col gap-5 pb-28 pt-6">
      <div className="px-4">
        <h1 className="text-[24px] font-bold tracking-tight text-ink">Настройки</h1>
        <p className="num pt-1 text-[14px] text-sub">FinNote v{APP_VERSION}</p>
      </div>

      <Card className="mx-4 flex items-center gap-3 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
          <IconLightbulb width={20} height={20} />
        </div>
        <div className="flex-1">
          <p className="text-[15px] font-medium text-ink">Предложить улучшение</p>
          <p className="text-[12px] text-sub">Нашли баг или есть идея? Расскажите автору</p>
        </div>
        <button
          type="button"
          onClick={onOpenIdeas}
          className="press rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-accent-text"
        >
          Открыть
        </button>
      </Card>

      <section className="flex flex-col gap-3 px-4">
        <h2 className="text-[15px] font-semibold text-ink">Оформление</h2>
        {(Object.keys(THEMES) as ThemeId[]).map((id) => {
          const t = THEMES[id];
          const active = settings.theme === id;
          return (
            <Card
              key={id}
              onClick={() => onSettings({ theme: id })}
              className={`p-4 ${active ? 'border-accent' : ''}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[15px] font-medium text-ink">{t.name}</p>
                  <p className="text-[12px] text-sub">{t.hint}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full border border-line" style={{ background: t.tokens.accent }} />
                  {active && (
                    <span style={{ color: 'var(--accent)' }}>
                      <IconCheck width={20} height={20} />
                    </span>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </section>

      <section className="flex flex-col gap-3 px-4">
        <h2 className="text-[15px] font-semibold text-ink">Основная валюта</h2>
        <div className="flex gap-2">
          {CURRENCIES.map((c: Currency) => (
            <button
              key={c}
              type="button"
              onClick={() => onSettings({ currency: c })}
              className={`press flex-1 rounded-2xl border py-3 text-[15px] font-semibold ${
                settings.currency === c
                  ? 'border-transparent bg-accent text-accent-text'
                  : 'border-line bg-surface text-sub'
              }`}
            >
              {c === 'RUB' ? '₽ RUB' : c === 'USD' ? '$ USD' : c === 'EUR' ? '€ EUR' : '₸ KZT'}
            </button>
          ))}
        </div>
        <p className="text-[12px] text-dim">
          Все суммы хранятся в рублях и пересчитываются по курсу ЦБ РФ при смене валюты.
        </p>
        <Card className="p-4">
          <p className="text-[13px] font-medium text-sub">Курс ЦБ РФ</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <p className="num text-[15px] font-semibold text-ink">1 $ = {formatRate(rates.USD)} ₽</p>
            <p className="num text-[15px] font-semibold text-ink">1 € = {formatRate(rates.EUR)} ₽</p>
            <p className="num text-[15px] font-semibold text-ink">1 ₸ = {formatRate(rates.KZT)} ₽</p>
          </div>
          <p className="mt-2 text-[12px] text-dim">{rateStatus}</p>
        </Card>
      </section>

      <section className="flex flex-col gap-3 px-4">
        <h2 className="text-[15px] font-semibold text-ink">Цель копилки</h2>
        <Card className="p-4">
          <input
            type="text"
            inputMode="decimal"
            value={goalRaw}
            onChange={(e) => {
              setEditingGoal(true);
              setGoalRaw(e.target.value);
            }}
            onBlur={saveGoal}
            placeholder="Например: 100000"
            className="num w-full rounded-2xl border border-line bg-surface-alt px-4 py-3 text-[16px] font-semibold text-ink outline-none focus:border-accent"
          />
          <p className="mt-2 text-[12px] text-dim">
            Введите цель в выбранной валюте. Можно использовать формулу: 50000+2*25000.
          </p>
        </Card>
      </section>

      <section className="flex flex-col gap-3 px-4">
        <h2 className="text-[15px] font-semibold text-ink">Уведомления и напоминания</h2>
        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[15px] font-medium text-ink">Напоминания FinNote</p>
              <p className="text-[12px] leading-[1.5] text-sub">
                Ежедневное вечернее напоминание и напоминание о запланированных расчётах.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.notificationsEnabled}
              onClick={async () => {
                if (settings.notificationsEnabled) {
                  onSettings({ notificationsEnabled: false });
                  return;
                }
                const permission = await enableNotifications();
                if (permission === 'granted') {
                  onSettings({ notificationsEnabled: true });
                } else if (!supportsNotifications()) {
                  setExportMsg('Браузер не поддерживает уведомления');
                  window.setTimeout(() => setExportMsg(''), 2500);
                }
              }}
              className="press relative h-7 w-12 shrink-0 rounded-full transition-colors"
              style={{ background: settings.notificationsEnabled ? 'var(--accent)' : 'var(--surface-alt)' }}
            >
              <span
                className="absolute top-0.5 h-6 w-6 rounded-full transition-all"
                style={{
                  left: settings.notificationsEnabled ? 22 : 2,
                  background: settings.notificationsEnabled ? 'var(--accent-text)' : 'var(--text-secondary)',
                }}
              />
            </button>
          </div>
          {settings.notificationsEnabled && (
            <label className="mt-4 flex flex-col gap-2">
              <span className="text-[13px] font-medium text-sub">Время напоминания</span>
              <input
                type="time"
                value={settings.reminderTime}
                onChange={(e) => onSettings({ reminderTime: e.target.value })}
                className="num w-full rounded-2xl border border-line bg-surface-alt px-4 py-3 text-[15px] font-semibold text-ink outline-none focus:border-accent"
              />
              <span className="text-[12px] text-dim">
                Например, в 21:00 напомним занести сегодняшние доходы, расходы и сделки.
              </span>
            </label>
          )}
        </Card>
      </section>

      <section className="flex flex-col gap-3 px-4">
        <h2 className="text-[15px] font-semibold text-ink">Мои предложения ({ideas.length})</h2>
        {ideas.length === 0 ? (
          <Card className="p-4">
            <p className="text-[14px] text-sub">Здесь появятся отправленные идеи и сообщения об ошибках.</p>
          </Card>
        ) : (
          ideas
            .slice()
            .sort((a, b) => b.createdAt - a.createdAt)
            .map((idea) => (
              <Card key={idea.id} className="p-4">
                <p className="text-[14px] leading-[1.5] text-ink">{idea.text}</p>
                <div className="mt-3 flex items-center justify-between">
                  <p className="num text-[12px] text-dim">
                    {new Date(idea.createdAt).toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  <button
                    type="button"
                    onClick={() => onDeleteIdea(idea.id)}
                    className="press text-dim"
                    aria-label="Удалить идею"
                  >
                    <IconTrash width={16} height={16} />
                  </button>
                </div>
              </Card>
            ))
        )}
      </section>

      <section className="flex flex-col gap-3 px-4">
        <h2 className="text-[15px] font-semibold text-ink">Данные</h2>
        <Card className="p-4">
          <p className="num text-[13px] text-sub">Операций: {trades.length} · Идей: {ideas.length}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={exportData}
              className="press flex-1 rounded-xl border border-line bg-surface-alt py-2.5 text-[14px] font-medium text-ink"
            >
              Копировать всё
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="press flex-1 rounded-xl border border-line bg-surface-alt py-2.5 text-[14px] font-medium text-ink"
            >
              Восстановить
            </button>
          </div>
          {exportMsg && <p className="mt-2 text-[12px] text-accent">{exportMsg}</p>}
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              void importData(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </Card>
      </section>

      {trades.length > 0 && (
        <section className="flex flex-col gap-2 px-4">
          <h2 className="text-[15px] font-semibold text-ink">Последние операции</h2>
          {trades
            .slice()
            .sort((a, b) => b.createdAt - a.createdAt)
            .slice(0, 3)
            .map((t) => (
              <TradeCard
                key={t.id}
                trade={t}
                currency={settings.currency}
                rates={rates}
                onDelete={onDeleteTrade}
              />
            ))}
        </section>
      )}

      <p className="px-4 text-center text-[12px] text-dim">Все данные хранятся только на этом устройстве.</p>
    </div>
  );
}
