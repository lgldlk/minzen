import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { useTranslation } from '../i18n';
import { KEYBOARD_SHORTCUTS, formatShortcutKeys } from '../constants/shortcuts';

interface ShortcutsHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ShortcutsHelpModal: React.FC<ShortcutsHelpModalProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();

  // Organize shortcuts by category
  const categories = [
    {
      name: 'general',
      titleKey: 'shortcuts.general',
      shortcuts: [
        KEYBOARD_SHORTCUTS.NEW_TASK,
        KEYBOARD_SHORTCUTS.SEARCH,
        KEYBOARD_SHORTCUTS.SETTINGS,
        KEYBOARD_SHORTCUTS.HELP,
        KEYBOARD_SHORTCUTS.ESCAPE,
      ],
    },
    {
      name: 'navigation',
      titleKey: 'shortcuts.navigation',
      shortcuts: [
        KEYBOARD_SHORTCUTS.INBOX_VIEW,
        KEYBOARD_SHORTCUTS.TODAY_VIEW,
        KEYBOARD_SHORTCUTS.UPCOMING_VIEW,
        KEYBOARD_SHORTCUTS.ANYTIME_VIEW,
        KEYBOARD_SHORTCUTS.SOMEDAY_VIEW,
        KEYBOARD_SHORTCUTS.LOGBOOK_VIEW,
      ],
    },
    {
      name: 'tasks',
      titleKey: 'shortcuts.tasks',
      shortcuts: [
        KEYBOARD_SHORTCUTS.TOGGLE_COMPLETE,
        KEYBOARD_SHORTCUTS.EDIT_TASK,
        KEYBOARD_SHORTCUTS.DELETE_TASK,
        KEYBOARD_SHORTCUTS.MULTI_SELECT,
      ],
    },
    {
      name: 'editing',
      titleKey: 'shortcuts.editing',
      shortcuts: [KEYBOARD_SHORTCUTS.UNDO, KEYBOARD_SHORTCUTS.REDO, KEYBOARD_SHORTCUTS.SAVE],
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className='fixed inset-0 z-50 bg-black/30 backdrop-blur-sm'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <div className='fixed inset-0 z-50 flex items-center justify-center pointer-events-none p-4'>
            <motion.div
              className='w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden pointer-events-auto'
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            >
              {/* Header */}
              <div className='flex items-center justify-between px-6 py-4 border-b border-stone-100'>
                <h2 className='font-serif text-xl font-bold text-stone-900'>{t('shortcuts.keyboardShortcuts')}</h2>
                <button
                  onClick={onClose}
                  className='p-2 rounded-lg hover:bg-stone-100 transition-colors'
                  aria-label={t('common.close')}
                >
                  <XMarkIcon className='w-5 h-5 text-stone-500' />
                </button>
              </div>

              {/* Content */}
              <div className='p-6 max-h-[60vh] overflow-y-auto'>
                {categories.map((category, idx) => (
                  <div key={category.name} className={idx > 0 ? 'mt-6' : ''}>
                    <h3 className='font-sans text-xs font-bold uppercase tracking-widest text-stone-400 mb-3'>
                      {t(category.titleKey)}
                    </h3>
                    <div className='space-y-2'>
                      {category.shortcuts.map((shortcut, itemIdx) => {
                        const displayKeys = formatShortcutKeys(shortcut.keys);
                        return (
                          <div key={itemIdx} className='flex items-center justify-between py-2'>
                            <span className='font-sans text-sm text-stone-700'>{t(shortcut.descriptionKey)}</span>
                            <div className='flex items-center gap-1'>
                              {displayKeys.map((key, keyIdx) => (
                                <span key={keyIdx}>
                                  <kbd className='px-2 py-1 bg-stone-100 rounded-md text-xs font-mono text-stone-600 border border-stone-200'>
                                    {key}
                                  </kbd>
                                  {keyIdx < displayKeys.length - 1 && <span className='mx-0.5 text-stone-400'>+</span>}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className='px-6 py-4 bg-stone-50 border-t border-stone-100'>
                <p className='font-sans text-xs text-stone-500 text-center'>
                  {t('common.back')}{' '}
                  <kbd className='px-1.5 py-0.5 bg-stone-200 rounded text-stone-600 font-mono'>?</kbd>{' '}
                  {t('shortcuts.pressKeyForHelp')}
                </p>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ShortcutsHelpModal;
