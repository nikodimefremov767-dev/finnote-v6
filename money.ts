import type { Currency } from '@/types';
import type { CurrencyRates } from '@/lib/rates';

const SYMBOLS: Record<Currency, string> = { RUB: '₽', USD: '$', EUR: '€', KZT: '₸' };

export function currencySymbol(currency: Currency): string {
  return SYMBOLS[currency];
}

export function formatAmount(value: number, currency: Currency): string {
  const formatted = new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 2,
  }).format(Math.abs(value));
  return `${formatted} ${SYMBOLS[currency]}`;
}

export function signedAmount(value: number, currency: Currency): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}${formatAmount(value, currency)}`;
}

export function convertToRub(amount: number, currency: Currency, rates: CurrencyRates): number {
  return amount * rates[currency];
}

export function convertFromRub(amountRub: number, currency: Currency, rates: CurrencyRates): number {
  return amountRub / rates[currency];
}

export function formatRubAmount(
  amountRub: number,
  currency: Currency,
  rates: CurrencyRates,
): string {
  return formatAmount(convertFromRub(amountRub, currency, rates), currency);
}

export function signedRubAmount(
  amountRub: number,
  currency: Currency,
  rates: CurrencyRates,
): string {
  return signedAmount(convertFromRub(amountRub, currency, rates), currency);
}

export function maskedOr(hide: boolean, value: string): string {
  return hide ? '••••••' : value;
}

// Safe math expression evaluator for input fields like "1000+500" or "(250*4)-80".
export function evaluateMath(input: string): number | null {
  const src = input.replace(/\s+/g, '').replace(/,/g, '.');
  if (!src) return null;
  if (/[a-zA-Zа-яА-ЯёЁ]/.test(src)) return null;

  const tokens = src.match(/\d*\.?\d+|[+\-*/()]/g);
  if (!tokens || tokens.join('') !== src) return null;

  let pos = 0;
  const peek = (): string | undefined => tokens[pos];
  const shift = (): string => tokens[pos++];

  function parseExpr(): number | null {
    let left = parseTerm();
    if (left === null) return null;
    while (peek() === '+' || peek() === '-') {
      const op = shift();
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number | null {
    let left = parseFactor();
    if (left === null) return null;
    while (peek() === '*' || peek() === '/') {
      const op = shift();
      const right = parseFactor();
      if (right === null) return null;
      if (op === '/' && right === 0) return null;
      left = op === '*' ? left * right : left / right;
    }
    return left;
  }

  function parseFactor(): number | null {
    const tok = peek();
    if (tok === undefined) return null;
    if (tok === '(') {
      shift();
      const inner = parseExpr();
      if (inner === null || shift() !== ')') return null;
      return inner;
    }
    if (tok === '-') {
      shift();
      const inner = parseFactor();
      return inner === null ? null : -inner;
    }
    if (tok === '+') {
      shift();
      return parseFactor();
    }
    const n = Number(tok);
    if (!Number.isFinite(n)) return null;
    shift();
    return n;
  }

  const result = parseExpr();
  if (result === null || pos !== tokens.length || !Number.isFinite(result)) return null;
  return result;
}

export function hasOperators(input: string): boolean {
  return /[+\-*/()]/.test(input);
}
