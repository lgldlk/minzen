import { useMemo } from 'react';
import { useTaskStore } from '../store';
import { Translations } from './types';
import { en } from './locales/en';
import { zh } from './locales/zh';

/**
 * Translation catalog
 */
const translations: Record<'en' | 'zh', Translations> = {
  en,
  zh,
};

/**
 * Get nested translation value from key path
 * @param obj - Translation object
 * @param path - Dot-separated path (e.g., 'common.save')
 * @returns Translation string or key if not found
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Dynamic nested object access for i18n
function getNestedValue(obj: any, path: string): string {
  const keys = path.split('.');
  let result = obj;

  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = result[key];
    } else {
      return path; // Fallback to key if translation not found
    }
  }

  return typeof result === 'string' ? result : path;
}

/**
 * Custom hook for translations
 *
 * @returns Translation function
 *
 * @example
 * const { t } = useTranslation();
 * return <h1>{t('views.inbox')}</h1>;
 */
export function useTranslation() {
  const language = useTaskStore((state) => state.language);

  const t = useMemo(() => {
    return (key: string, replacements?: Record<string, string | number>): string => {
      const locale = translations[language] || translations.en;
      let translation = getNestedValue(locale, key);

      // Handle replacements like {count}
      if (replacements) {
        Object.entries(replacements).forEach(([placeholder, value]) => {
          translation = translation.replace(`{${placeholder}}`, String(value));
        });
      }

      return translation;
    };
  }, [language]);

  return { t, language };
}

/**
 * Get translation without hook (for use outside React components)
 * @param key - Translation key
 * @param language - Language code
 * @param replacements - Optional replacements for placeholders
 */
export function translate(
  key: string,
  language: 'en' | 'zh' = 'en',
  replacements?: Record<string, string | number>
): string {
  const locale = translations[language] || translations.en;
  let translation = getNestedValue(locale, key);

  if (replacements) {
    Object.entries(replacements).forEach(([placeholder, value]) => {
      translation = translation.replace(`{${placeholder}}`, String(value));
    });
  }

  return translation;
}

/**
 * i18n instance for use in non-React contexts (stores, utilities)
 * Automatically detects language from localStorage
 */
const i18n = {
  t: (key: string, replacements?: Record<string, string | number>): string => {
    // Try to get language from localStorage, fallback to 'zh'
    let language: 'en' | 'zh' = 'zh';
    try {
      const stored = localStorage.getItem('language');
      if (stored === 'en' || stored === 'zh') {
        language = stored;
      }
    } catch (_error) {
      // localStorage might not be available
    }
    return translate(key, language, replacements);
  },
};

export default i18n;
