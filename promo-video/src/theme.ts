import { loadFont as loadInstrumentSans } from '@remotion/google-fonts/InstrumentSans';
import { loadFont as loadSchibstedGrotesk } from '@remotion/google-fonts/SchibstedGrotesk';

// Mesmas fontes do site (DESIGN.md): Schibsted Grotesk 700 nos títulos, Instrument Sans no resto.
const instrument = loadInstrumentSans('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin'] });
const schibsted = loadSchibstedGrotesk('normal', { weights: ['700'], subsets: ['latin'] });

export const FONTS = {
  sans: instrument.fontFamily,
  display: schibsted.fontFamily,
};

// Tema Dose (modo claro) convertido de frontend/src/styles/tokens.css. Um só acento verde.
export const THEME = {
  bg: '#faf7ef',
  surface100: '#fffdf9',
  surface200: '#f5f2eb',
  surface300: '#eae7de',
  border: '#cbd6c9',
  borderStrong: '#9ba99d',
  accent: '#007948',
  accentHover: '#005f3a',
  accentLight: '#005f3a',
  accentMuted: '#a9e8c6',
  accentInk: '#f8fdfa',
  textPrimary: '#0c1c16',
  textSecondary: '#26342f',
  textMuted: '#4c5c55',
  emerald: '#005f3a',
  emeraldLight: '#005f3a',
  amber: '#26342f',
  indigo: '#007948',
  discord: '#5865F2',
};
