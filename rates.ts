import type { Currency } from '@/types';

export const CBR_RATES_URL = 'https://www.cbr-xml-daily.ru/daily_json.js';
export const RATES_STORAGE_KEY = 'finnote.cbr-rates';

export type CurrencyRates = Record<Currency, number>;
export type RateSource = 'cbr' | 'cache' | 'fallback';

export const FALLBACK_RATES: CurrencyRates = {
  RUB: 1,
  USD: 90,
  EUR: 98,
  KZT: 0.185,
};

export interface StoredRates {
  rates: CurrencyRates;
  updatedAt: number;
}

interface CbrCurrency {
  Value: number;
  Nominal: number;
}

interface CbrPayload {
  Date?: string;
  Valute?: {
    USD?: CbrCurrency;
    EUR?: CbrCurrency;
    KZT?: CbrCurrency;
  };
}

function isPositiveFinite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function readStored(value: unknown): StoredRates | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as Partial<StoredRates>;
  const rates = candidate.rates;
  if (
    !rates ||
    !isPositiveFinite(rates.RUB) ||
    !isPositiveFinite(rates.USD) ||
    !isPositiveFinite(rates.EUR)
  ) {
    return null;
  }
  return {
    rates: {
      RUB: 1,
      USD: rates.USD,
      EUR: rates.EUR,
      KZT: isPositiveFinite(rates.KZT) ? rates.KZT : FALLBACK_RATES.KZT,
    },
    updatedAt: isPositiveFinite(candidate.updatedAt) ? candidate.updatedAt : Date.now(),
  };
}

export function readCachedRates(): StoredRates | null {
  try {
    const raw = window.localStorage.getItem(RATES_STORAGE_KEY);
    return raw ? readStored(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function saveCachedRates(stored: StoredRates): void {
  try {
    window.localStorage.setItem(RATES_STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // The app can continue with the in-memory rate set.
  }
}

export async function fetchCbrRates(): Promise<StoredRates> {
  const response = await fetch(CBR_RATES_URL, {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new Error(`CBR request failed: ${response.status}`);

  const payload = (await response.json()) as CbrPayload;
  const usd = payload.Valute?.USD;
  const eur = payload.Valute?.EUR;
  const kzt = payload.Valute?.KZT;
  const usdRate = usd ? usd.Value / usd.Nominal : NaN;
  const eurRate = eur ? eur.Value / eur.Nominal : NaN;
  const kztRate = kzt ? kzt.Value / kzt.Nominal : NaN;
  if (!isPositiveFinite(usdRate) || !isPositiveFinite(eurRate)) {
    throw new Error('CBR response has invalid rates');
  }

  const parsedDate = payload.Date ? Date.parse(payload.Date) : NaN;
  const stored: StoredRates = {
    rates: {
      RUB: 1,
      USD: usdRate,
      EUR: eurRate,
      KZT: isPositiveFinite(kztRate) ? kztRate : FALLBACK_RATES.KZT,
    },
    updatedAt: Number.isFinite(parsedDate) ? parsedDate : Date.now(),
  };
  saveCachedRates(stored);
  return stored;
}

export function formatRate(value: number): string {
  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
