import type { ThemeId } from '@/types';

export interface ThemeTokens {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  accent: string;
  accentText: string;
  accentSoft: string;
  positive: string;
  negative: string;
  amber: string;
  danger: string;
  placeholder: string;
}

export const THEMES: Record<ThemeId, { name: string; hint: string; tokens: ThemeTokens }> = {
  t: {
    name: 'Т-Стиль (Жёлтый графит)',
    hint: 'Фирменный жёлтый на глубоком графите',
    tokens: {
      bg: '#121214',
      surface: '#1C1C1E',
      surfaceAlt: '#232326',
      border: 'rgba(255,255,255,0.06)',
      text: '#F2F2F4',
      textSecondary: '#8E8E93',
      textTertiary: '#6B6B70',
      accent: '#FFDD2D',
      accentText: '#121214',
      accentSoft: 'rgba(255,221,45,0.12)',
      positive: '#22C55E',
      negative: '#EF4444',
      amber: '#F59E0B',
      danger: '#EF4444',
      placeholder: '#5A5A60',
    },
  },
  emerald: {
    name: 'Изумрудный (v4.0)',
    hint: 'Тёмно-зелёная классика прошлой версии',
    tokens: {
      bg: '#0C1210',
      surface: '#15201B',
      surfaceAlt: '#1C2A23',
      border: 'rgba(255,255,255,0.07)',
      text: '#EAF2EE',
      textSecondary: '#8DA096',
      textTertiary: '#64796E',
      accent: '#34D399',
      accentText: '#07130D',
      accentSoft: 'rgba(52,211,153,0.12)',
      positive: '#34D399',
      negative: '#F87171',
      amber: '#D9A441',
      danger: '#F87171',
      placeholder: '#5A6E63',
    },
  },
};

export function applyTheme(themeId: ThemeId): void {
  const tokens = THEMES[themeId].tokens;
  const root = document.documentElement;
  const vars: Record<string, string> = {
    '--bg': tokens.bg,
    '--surface': tokens.surface,
    '--surface-alt': tokens.surfaceAlt,
    '--border': tokens.border,
    '--text': tokens.text,
    '--text-secondary': tokens.textSecondary,
    '--text-tertiary': tokens.textTertiary,
    '--accent': tokens.accent,
    '--accent-text': tokens.accentText,
    '--accent-soft': tokens.accentSoft,
    '--positive': tokens.positive,
    '--negative': tokens.negative,
    '--amber': tokens.amber,
    '--danger': tokens.danger,
    '--placeholder': tokens.placeholder,
  };
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  root.dataset.theme = themeId;
}
