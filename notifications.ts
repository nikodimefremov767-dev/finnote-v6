import type { Trade } from '@/types';

const DAILY_SENT_KEY = 'finnote.reminder-daily';
const DUE_SENT_KEY = 'finnote.reminder-due';

export function supportsNotifications(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export async function enableNotifications(): Promise<NotificationPermission> {
  if (!supportsNotifications()) return 'denied';
  if (Notification.permission === 'granted') return 'granted';
  const permission = await Notification.requestPermission();
  return permission;
}

export function showNotification(title: string, body: string): void {
  if (!supportsNotifications() || Notification.permission !== 'granted') return;
  try {
    new Notification(title, { body, silent: false });
  } catch {
    // Notification delivery is best-effort.
  }
}

function minutesOfDay(time: string): number {
  const [h, m] = time.split(':').map((v) => Number(v));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 21 * 60;
  return h * 60 + m;
}

export function checkDailyReminder(time: string): void {
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  try {
    if (window.localStorage.getItem(DAILY_SENT_KEY) === todayKey) return;
  } catch {
    // Without storage we would resend every minute; skip politely.
    return;
  }
  if (now.getHours() * 60 + now.getMinutes() < minutesOfDay(time)) return;
  try {
    window.localStorage.setItem(DAILY_SENT_KEY, todayKey);
  } catch {
    return;
  }
  showNotification('FinNote', 'Не забудьте занести сегодняшние доходы, расходы и сделки в FinNote');
}

// The scheduler runs while the app is open; due trades are reminded once per day.
export function checkUpcomingDueReminders(trades: Trade[]): void {
  const now = Date.now();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const dueIds = trades
    .filter((t) => t.occurredAt > Math.max(now, startOfToday.getTime() + 86_400_000))
    .map((t) => `${t.id}:${new Date(t.occurredAt).toDateString()}`);

  if (dueIds.length === 0) return;
  const monthKey = new Date().toDateString();

  let sent: string[] = [];
  try {
    const raw = window.localStorage.getItem(DUE_SENT_KEY);
    sent = raw ? (JSON.parse(raw) as string[]) : [];
    if (!Array.isArray(sent)) sent = [];
  } catch {
    sent = [];
  }

  const pending = dueIds.filter((key) => !sent.includes(key));
  if (pending.length === 0) return;

  const next = sent.filter((key) => dueIds.includes(key)).concat(pending);
  try {
    window.localStorage.setItem(DUE_SENT_KEY, JSON.stringify(next));
  } catch {
    return;
  }
  showNotification(
    'FinNote',
    pending.length === 1
      ? 'Сегодня запланирована операция — не забудьте занести её в FinNote'
      : `Сегодня ${pending.length} запланированных операций — проверьте календарь`,
  );
}
