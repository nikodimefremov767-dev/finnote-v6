export function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDay(ts: number): string {
  return new Date(ts).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  });
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function dayLabel(ts: number): string {
  const now = new Date();
  const d = new Date(ts);
  if (sameDay(d, now)) return 'Сегодня';
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(d, yesterday)) return 'Вчера';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function formatDateTime(ts: number): string {
  return `${dayLabel(ts)}, ${formatTime(ts)}`;
}

export function isToday(ts: number): boolean {
  return dayKey(ts) === dayKey(Date.now());
}

export function monthTitle(date: Date): string {
  const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return capital(date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }));
}

export function toLocalDateInput(ts: number): string {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function parseDateInput(value: string): number | null {
  const parts = value.split('-').map((v) => Number(v));
  const [y, m, d] = parts;
  if (!y || !m || !d || parts.length !== 3) return null;
  const date = new Date(y, m - 1, d, 12, 0, 0);
  return Number.isFinite(date.getTime()) ? date.getTime() : null;
}
