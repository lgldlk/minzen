import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';
import { useTranslation } from '../../i18n';
import { LanguageSelector } from './LanguageSelector';
import { ThemePicker } from './ThemePicker';
import { ThemeCustomizer } from './ThemeCustomizer';
import { DataManagement } from './DataManagement';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { t } = useTranslation();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 bg-stone-900/50 backdrop-blur-sm z-40'
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg z-50'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='bg-bg-primary rounded-2xl shadow-premium-xl border border-border-color overflow-hidden'>
              {/* Header */}
              <div className='flex items-center justify-between px-6 py-4 border-b border-border-color bg-bg-secondary'>
                <div className='flex items-center gap-3'>
                  <div className='w-10 h-10 rounded-full bg-accent-primary/10 flex items-center justify-center'>
                    <Cog6ToothIcon className='w-5 h-5 text-accent-primary' />
                  </div>
                  <div>
                    <h2 className='text-lg font-semibold text-text-primary'>{t('settings.title')}</h2>
                    <p className='text-xs text-text-tertiary'>{t('settings.preferences')}</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className='p-2 rounded-lg hover:bg-hover-bg transition-colors'
                  aria-label={t('common.close')}
                >
                  <XMarkIcon className='w-5 h-5 text-text-secondary' />
                </button>
              </div>

              {/* Content */}
              <div className='p-6 space-y-6 max-h-[70vh] overflow-y-auto'>
                {/* Appearance Section */}
                <div className='space-y-4'>
                  <div className='flex items-center gap-2'>
                    <h3 className='text-base font-semibold text-text-primary'>{t('settings.appearance')}</h3>
                  </div>

                  {/* Theme Picker */}
                  <ThemePicker />

                  {/* Theme Customizer */}
                  <div className='pt-3 border-t border-border-color'>
                    <ThemeCustomizer />
                  </div>

                  {/* Language Selector */}
                  <LanguageSelector />
                </div>

                {/* Data Management Section */}
                <div className='pt-4 border-t border-border-color'>
                  <DataManagement />
                </div>
              </div>

              {/* Footer */}
              <div className='px-6 py-4 bg-bg-secondary border-t border-border-color'>
                <motion.button
                  onClick={onClose}
                  className='w-full px-4 py-2.5 bg-accent-primary hover:bg-accent-dark text-white rounded-lg font-medium transition-colors'
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  {t('common.done')}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
