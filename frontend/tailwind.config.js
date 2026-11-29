/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Career workspace palette: ink, plum and a single rose accent.
        background: '#1d1a31',
        surface: {
          50: '#fff7f9',
          100: '#26213b',
          200: '#332844',
          300: '#46324d',
          border: '#654d62',
        },
        accent: {
          DEFAULT: '#f08cae',
          hover: '#f6b4c7',
          light: '#f6b4c7',
          muted: 'rgba(240, 140, 174, 0.16)',
          solid: '#9a4c95',
          'solid-hover': '#7f3e7b',
        },
        // Keep legacy utility names on-brand while components migrate to tokens.
        blue: {
          300: '#f6b4c7',
          400: '#f08cae',
          500: '#f08cae',
          600: '#f08cae',
          700: '#7f3e7b',
        },
        rose: {
          300: '#f7c6c6',
          400: '#f2a0a0',
          500: '#c66d6d',
          600: '#a95555',
        },
        emerald: {
          300: '#c9e2d3',
          400: '#a9d6c0',
          500: '#82b99f',
          600: '#6a987f',
        },
        green: {
          300: '#c9e2d3',
          400: '#a9d6c0',
          500: '#82b99f',
          600: '#6a987f',
        },
        amber: {
          200: '#f9e0bd',
          300: '#f7d9b1',
          400: '#f4c58b',
          500: '#e8ad6a',
          600: '#c88b4c',
        },
        yellow: {
          300: '#f7d9b1',
          400: '#f4c58b',
          500: '#e8ad6a',
        },
        sky: {
          300: '#d0dcef',
          400: '#b7c8e8',
          500: '#9db2d8',
        },
        cyan: {
          300: '#d0dcef',
          400: '#b7c8e8',
          500: '#9db2d8',
        },
        teal: {
          400: '#a9d6c0',
          500: '#82b99f',
        },
        mauve: '#9a4c95',
        blush: '#c1a5a9',
        success: '#a9d6c0',
        warning: '#f4c58b',
        error: '#f2a0a0',
        info: '#b7c8e8',
        indigo: {
          300: '#d7c5ca',
          400: '#c1a5a9',
          500: '#9a4c95',
          600: '#4d2d52',
        },
        purple: {
          300: '#d7c5ca',
          400: '#c1a5a9',
          500: '#9a4c95',
          600: '#4d2d52',
        },
        slate: {
          50: '#fff7f9',
          100: '#f1e6e9',
          200: '#e4d6dc',
          300: '#d7c5ca',
          400: '#c1a5a9',
          500: '#9d858e',
          600: '#806b78',
          700: '#654d62',
          800: '#46324d',
          900: '#26213b',
          950: '#1d1a31',
        },
        txt: {
          primary: '#fff7f9',
          secondary: '#d7c5ca',
          muted: '#c1a5a9',
        },
        'accent-blue': '#f08cae',
      },
      fontFamily: {
        sans: ['DM Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Space Grotesk', 'DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      borderRadius: {
        sm: '0.375rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
      },
      boxShadow: {
        card: '0 1px 2px rgb(12 8 22 / 0.24), 0 10px 24px rgb(12 8 22 / 0.12)',
      },
    },
  },
  plugins: [],
}
