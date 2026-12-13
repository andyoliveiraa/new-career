import { en, type TranslationDict } from './locales/en';
import { type LanguageCode } from './types';

export * from './types';

// Só o inglês (língua base e de recurso) vai no ficheiro principal.
// As outras línguas são descarregadas quando são escolhidas.
const LOADERS: Partial<Record<LanguageCode, () => Promise<TranslationDict>>> = {
  pt: () => import('./locales/pt').then((m) => m.pt),
  de: () => import('./locales/de').then((m) => m.de),
  es: () => import('./locales/es').then((m) => m.es),
  zh: () => import('./locales/zh').then((m) => m.zh),
  ar: () => import('./locales/ar').then((m) => m.ar),
  ko: () => import('./locales/ko').then((m) => m.ko),
};

const LOADED: Partial<Record<LanguageCode, TranslationDict>> = { en };
const PENDING: Partial<Record<LanguageCode, Promise<void>>> = {};

export function isLanguageLoaded(lang: LanguageCode): boolean {
  return Boolean(LOADED[lang]);
}

export function loadLanguage(lang: LanguageCode): Promise<void> {
  if (LOADED[lang]) return Promise.resolve();
  const loader = LOADERS[lang];
  if (!loader) return Promise.resolve();
  if (!PENDING[lang]) {
    PENDING[lang] = loader()
      .then((dict) => {
        LOADED[lang] = dict;
      })
      .finally(() => {
        delete PENDING[lang];
      });
  }
  return PENDING[lang]!;
}

type NestedKeys<T> = {
  [K in keyof T & string]: T[K] extends Record<string, string>
    ? `${K}.${keyof T[K] & string}`
    : never;
}[keyof T & string];

export type TranslationKey = NestedKeys<TranslationDict>;

export function translate(
  lang: LanguageCode,
  key: TranslationKey,
  vars?: Record<string, string | number>
): string {
  const [section, item] = key.split('.') as [keyof TranslationDict, string];
  const dict = LOADED[lang] || en;
  const sectionObj = dict[section] as Record<string, string> | undefined;
  const fallbackSection = en[section] as Record<string, string> | undefined;
  let text = sectionObj?.[item] ?? fallbackSection?.[item] ?? key;

  if (vars) {
    for (const [varName, value] of Object.entries(vars)) {
      text = text.replace(new RegExp(`\\{${varName}\\}`, 'g'), String(value));
    }
  }
  return text;
}
