/** @type {import('tailwindcss').Config} */
// Todos os valores vêm de src/styles/tokens.css (ver DESIGN.md). O tema substitui as escalas
// do Tailwind: classes fora do sistema (cores da paleta padrão, meias-medidas, raios e sombras
// extra) deixam de existir de propósito.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      paper: { DEFAULT: 'var(--color-paper)', 2: 'var(--color-paper-2)', 3: 'var(--color-paper-3)' },
      surface: 'var(--color-surface)',
      ink: { DEFAULT: 'var(--color-ink)', 2: 'var(--color-ink-2)' },
      muted: 'var(--color-muted)',
      rule: { DEFAULT: 'var(--color-rule)', strong: 'var(--color-rule-strong)' },
      accent: {
        DEFAULT: 'var(--color-accent)',
        deep: 'var(--color-accent-deep)',
        soft: 'var(--color-accent-soft)',
        ink: 'var(--color-accent-ink)',
      },
      focus: 'var(--color-focus)',
      success: 'var(--color-success)',
      error: { DEFAULT: 'var(--color-error)', soft: 'var(--color-error-soft)' },
      scrim: 'var(--color-scrim)',
      tint: {
        1: 'var(--tint-1)', 2: 'var(--tint-2)', 3: 'var(--tint-3)', 4: 'var(--tint-4)',
        5: 'var(--tint-5)', 6: 'var(--tint-6)', 7: 'var(--tint-7)',
      },
    },
    spacing: {
      0: 'var(--space-0)', px: 'var(--stroke-hairline)',
      1: 'var(--space-1)', 2: 'var(--space-2)', 3: 'var(--space-3)', 4: 'var(--space-4)', 5: 'var(--space-5)',
      6: 'var(--space-6)', 8: 'var(--space-8)', 10: 'var(--space-10)', 12: 'var(--space-12)', 16: 'var(--space-16)',
      24: 'var(--space-24)',
      hit: 'var(--hit-target)', control: 'var(--control-h)', 'control-lg': 'var(--control-h-lg)',
      'icon-sm': 'var(--icon-sm)', 'icon-md': 'var(--icon-md)', 'icon-lg': 'var(--icon-lg)', marker: 'var(--marker-size)',
    },
    fontFamily: {
      sans: 'var(--font-body)',
      display: 'var(--font-display)',
    },
    fontSize: {
      xs: ['var(--text-xs)', { lineHeight: 'var(--leading-body)' }],
      sm: ['var(--text-sm)', { lineHeight: 'var(--leading-body)' }],
      base: ['var(--text-md)', { lineHeight: 'var(--leading-body)' }],
      md: ['var(--text-md)', { lineHeight: 'var(--leading-body)' }],
      lg: ['var(--text-lg)', { lineHeight: 'var(--leading-snug)' }],
      xl: ['var(--text-xl)', { lineHeight: 'var(--leading-snug)' }],
      '2xl': ['var(--text-2xl)', { lineHeight: 'var(--leading-tight)' }],
      hero: ['var(--text-hero)', { lineHeight: 'var(--leading-tight)' }],
    },
    fontWeight: {
      normal: 'var(--weight-regular)',
      medium: 'var(--weight-medium)',
      bold: 'var(--weight-bold)',
    },
    borderRadius: {
      none: 'var(--space-0)',
      control: 'var(--radius-control)',
      surface: 'var(--radius-surface)',
      pill: 'var(--radius-pill)',
      full: 'var(--radius-pill)',
    },
    borderWidth: {
      0: 'var(--space-0)',
      DEFAULT: 'var(--stroke-hairline)',
      2: 'var(--stroke-emphasis)',
      rim: 'var(--stroke-rim)',
    },
    boxShadow: {
      none: 'none',
      overlay: 'var(--shadow-overlay)',
    },
    zIndex: {
      base: 'var(--z-base)', raised: 'var(--z-raised)', sticky: 'var(--z-sticky)', dropdown: 'var(--z-dropdown)',
      overlay: 'var(--z-overlay)', modal: 'var(--z-modal)', toast: 'var(--z-toast)', tooltip: 'var(--z-tooltip)',
    },
    transitionDuration: {
      DEFAULT: 'var(--dur-micro)',
      micro: 'var(--dur-micro)',
      short: 'var(--dur-short)',
    },
    transitionTimingFunction: {
      DEFAULT: 'var(--ease-out)',
      out: 'var(--ease-out)',
    },
    extend: {
      maxWidth: {
        container: 'var(--container)',
        wide: 'var(--container-wide)',
        measure: 'var(--measure)',
      },
    },
  },
  plugins: [],
};
