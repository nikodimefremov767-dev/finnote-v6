/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-alt': 'var(--surface-alt)',
        line: 'var(--border)',
        ink: 'var(--text)',
        sub: 'var(--text-secondary)',
        dim: 'var(--text-tertiary)',
        accent: 'var(--accent)',
        'accent-text': 'var(--accent-text)',
        'accent-soft': 'var(--accent-soft)',
        positive: 'var(--positive)',
        negative: 'var(--negative)',
        amber: 'var(--amber)',
        danger: 'var(--danger)',
      },
      borderRadius: {
        card: '20px',
      },
    },
  },
  plugins: [],
};
