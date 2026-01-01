import { motion } from 'framer-motion';
import { useTaskStore } from '../../store';
import { useTranslation } from '../../i18n';

const PRESET_COLORS = [
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Purple', value: '#a855f7' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Green', value: '#10b981' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Red', value: '#ef4444' },
];

export function ThemeCustomizer() {
  const { t } = useTranslation();
  const themeCustomization = useTaskStore((state) => state.themeCustomization);
  const setThemeCustomization = useTaskStore((state) => state.setThemeCustomization);

  const currentAccent = themeCustomization.accentColor || '#3b82f6';
  const currentFontSize = themeCustomization.fontSize || 'medium';
  const currentDensity = themeCustomization.density || 'comfortable';

  return (
    <div className='space-y-6'>
      <h3 className='text-sm font-semibold text-text-secondary uppercase tracking-wider'>
        {t('settings.customization')}
      </h3>

      {/* Accent Color */}
      <div className='space-y-3'>
        <label className='text-sm font-medium text-text-primary'>{t('settings.accentColor')}</label>
        <div className='flex gap-2 flex-wrap'>
          {PRESET_COLORS.map((color) => {
            const isSelected = currentAccent === color.value;
            return (
              <motion.button
                key={color.value}
                onClick={() => setThemeCustomization({ accentColor: color.value })}
                className={`
                  w-12 h-12 rounded-lg border-3 transition-all shadow-md
                  ${
                    isSelected
                      ? 'border-text-primary shadow-lg ring-2 ring-offset-2 ring-text-primary/30 scale-110'
                      : 'border-border-color hover:scale-105'
                  }
                `}
                style={{ backgroundColor: color.value }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                title={color.name}
              >
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className='w-full h-full flex items-center justify-center'
                  >
                    <svg
                      className='w-6 h-6 text-white drop-shadow-md'
                      fill='none'
                      viewBox='0 0 24 24'
                      stroke='currentColor'
                    >
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={3} d='M5 13l4 4L19 7' />
                    </svg>
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Font Size */}
      <div className='space-y-3'>
        <label className='text-sm font-medium text-text-primary'>{t('settings.fontSize')}</label>
        <div className='flex gap-2'>
          {(['small', 'medium', 'large'] as const).map((size) => {
            const isSelected = currentFontSize === size;
            return (
              <motion.button
                key={size}
                onClick={() => setThemeCustomization({ fontSize: size })}
                className={`
                  flex-1 px-4 py-3 rounded-lg border-2 transition-all font-medium
                  ${
                    isSelected
                      ? 'border-accent-primary bg-accent-primary text-white shadow-lg'
                      : 'border-border-color bg-bg-secondary text-text-secondary hover:border-accent-light'
                  }
                `}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className={size === 'small' ? 'text-sm' : size === 'large' ? 'text-lg' : 'text-base'}>
                  {t(`settings.${size}`)}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Density */}
      <div className='space-y-3'>
        <label className='text-sm font-medium text-text-primary'>{t('settings.density')}</label>
        <div className='flex gap-2'>
          {(['compact', 'comfortable', 'spacious'] as const).map((density) => {
            const isSelected = currentDensity === density;
            return (
              <motion.button
                key={density}
                onClick={() => setThemeCustomization({ density })}
                className={`
                  flex-1 px-4 py-3 rounded-lg border-2 transition-all font-medium
                  ${
                    isSelected
                      ? 'border-accent-primary bg-accent-primary text-white shadow-lg'
                      : 'border-border-color bg-bg-secondary text-text-secondary hover:border-accent-light'
                  }
                `}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {t(`settings.${density}`)}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
