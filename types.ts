export type Currency = 'RUB' | 'USD' | 'EUR' | 'KZT';
export type AccountId = 'free' | 'savings' | 'circulation';
export type TradeDirection = 'in' | 'out';
export type ThemeId = 't' | 'emerald';

export interface Trade {
  id: string;
  accountId: AccountId;
  direction: TradeDirection;
  amountRub: number;
  note: string;
  occurredAt: number;
  photo: string | null;
  createdAt: number;
}

export interface TradeDraft {
  accountId: AccountId;
  direction: TradeDirection;
  amount: number;
  currency: Currency;
  note: string;
  occurredAt: number;
  photo: string | null;
}

export interface Idea {
  id: string;
  text: string;
  createdAt: number;
}

export interface AppSettings {
  theme: ThemeId;
  currency: Currency;
  hideBalance: boolean;
  savingsGoalRub: number;
  userName: string;
  notificationsEnabled: boolean;
  reminderTime: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 't',
  currency: 'RUB',
  hideBalance: false,
  savingsGoalRub: 0,
  userName: '',
  notificationsEnabled: false,
  reminderTime: '21:00',
};

export const APP_VERSION = '6.0';

export const ACCOUNTS: { id: AccountId; name: string; hint: string }[] = [
  { id: 'free', name: 'Свободные деньги', hint: 'Ежедневные расходы' },
  { id: 'savings', name: 'Копилка с целью', hint: 'Накопления' },
  { id: 'circulation', name: 'В обороте', hint: 'Сделки и инвестиции' },
];

export const ACCOUNT_NAMES: Record<AccountId, string> = {
  free: 'Свободные деньги',
  savings: 'Копилка с целью',
  circulation: 'В обороте',
};

export const CURRENCIES: Currency[] = ['RUB', 'USD', 'EUR', 'KZT'];
