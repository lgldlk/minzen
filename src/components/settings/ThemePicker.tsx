import { motion } from 'framer-motion';
import { SunIcon, MoonIcon, ComputerDesktopIcon } from '@heroicons/react/24/outline';
import { useTaskStore } from '../../store';
import { Theme } from '../../types';
import { useTranslation } from '../../i18n';

export function ThemePicker() {
  const { t } = useTranslation();
  const theme = useTaskStore((state) => state.theme);
  const setTheme = useTaskStore((state) => state.setTheme);

  const themes: { code: Theme; label: string; icon: typeof SunIcon; preview: string }[] = [
    {
      code: 'auto',
      label: t('settings.autoTheme'),
      icon: ComputerDesktopIcon,
      preview: 'bg-gradient-to-br from-stone-300 via-stone-500 to-stone-700',
    },
    {
      code: 'light',
      label: t('settings.lightTheme'),
      icon: SunIcon,
      preview: 'bg-gradient-to-br from-cream to-paper-light',
    },
    {
      code: 'dark',
      label: t('settings.darkTheme'),
      icon: MoonIcon,
      preview: 'bg-gradient-to-br from-stone-900 to-stone-800',
    },
  ];

  return (
    <div className='space-y-3'>
      <h3 className='text-sm font-semibold text-text-secondary uppercase tracking-wider'>{t('settings.theme')}</h3>
      <div className='flex gap-4'>
        {themes.map((themeOption) => {
          const Icon = themeOption.icon;
          const isSelected = theme === themeOption.code;
          return (
            <motion.button
              key={themeOption.code}
              onClick={() => setTheme(themeOption.code)}
              className={`
                flex-1 relative overflow-hidden rounded-xl border-3 shadow-md
                transition-all duration-300
                ${
                  isSelected
                    ? 'border-accent-primary shadow-lg ring-2 ring-accent-primary/30'
                    : 'border-border-color hover:border-accent-light hover:shadow-lg'
                }
              `}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              <div className={`${themeOption.preview} h-28 flex items-center justify-center relative`}>
                <Icon
                  className={`w-10 h-10 ${
                    themeOption.code === 'dark'
                      ? 'text-stone-200'
                      : themeOption.code === 'auto'
                        ? 'text-stone-100'
                        : 'text-stone-700'
                  } ${isSelected ? 'scale-110' : ''} transition-transform`}
                />
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className='absolute top-3 right-3 w-6 h-6 bg-accent-primary rounded-full flex items-center justify-center shadow-lg'
                  >
                    <svg className='w-4 h-4 text-white' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={3} d='M5 13l4 4L19 7' />
                    </svg>
                  </motion.div>
                )}
              </div>
              <div
                className={`
                  py-3 text-center text-sm font-semibold transition-colors
                  ${isSelected ? 'bg-accent-primary text-white' : 'bg-bg-secondary text-text-secondary'}
                `}
              >
                {themeOption.label}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
