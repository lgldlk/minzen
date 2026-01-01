import { motion } from 'framer-motion';
import { useTaskStore } from '../../store';
import { Language } from '../../types';
import { useTranslation } from '../../i18n';

export function LanguageSelector() {
  const { t } = useTranslation();
  const language = useTaskStore((state) => state.language);
  const setLanguage = useTaskStore((state) => state.setLanguage);

  const languages: { code: Language; label: string; flag: string }[] = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'zh', label: '中文', flag: '🇨🇳' },
  ];

  return (
    <div className='space-y-3'>
      <h3 className='text-sm font-semibold text-text-secondary uppercase tracking-wider'>{t('settings.language')}</h3>
      <div className='flex gap-4'>
        {languages.map((lang) => {
          const isSelected = language === lang.code;
          return (
            <motion.button
              key={lang.code}
              onClick={() => setLanguage(lang.code)}
              className={`
                flex-1 relative flex items-center justify-center gap-3 px-6 py-4 rounded-xl border-3 shadow-md
                transition-all duration-300
                ${
                  isSelected
                    ? 'border-accent-primary bg-accent-primary shadow-lg ring-2 ring-accent-primary/30'
                    : 'border-border-color bg-bg-secondary hover:border-accent-light hover:shadow-lg'
                }
              `}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              <span className='text-3xl'>{lang.flag}</span>
              <span className={`font-semibold text-base ${isSelected ? 'text-white' : 'text-text-secondary'}`}>
                {lang.label}
              </span>
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className='absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg'
                >
                  <svg className='w-4 h-4 text-accent-primary' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={3} d='M5 13l4 4L19 7' />
                  </svg>
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
