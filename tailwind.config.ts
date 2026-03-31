
import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}','./components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:          'var(--bg)',
        card:        'var(--bg-card)',
        elevated:    'var(--bg-elevated)',
        border:      'rgba(255,255,255,0.06)',
        primary:     'var(--text-primary)',
        secondary:   'var(--text-secondary)',
        muted:       'var(--text-muted)',
        purple:      'var(--purple)',
        green:       'var(--green)',
        blue:        'var(--blue)',
        amber:       'var(--amber)',
        red:         'var(--red)',
      },
      fontFamily: {
        sans:    'var(--font-sans)',
        mono:    'var(--font-mono)',
        display: 'var(--font-display)',
      },
      borderRadius: {
        sm: 'var(--r-sm)',
        md: 'var(--r-md)',
        lg: 'var(--r-lg)',
        xl: 'var(--r-xl)',
      },
    },
  },
  plugins: [],
};
export default config;
