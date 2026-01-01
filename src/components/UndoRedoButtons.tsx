import { ArrowUturnLeftIcon, ArrowUturnRightIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useUndoRedo } from '../hooks/useUndoRedo';
import { useTranslation } from '../i18n';

/**
 * UndoRedoButtons Component
 *
 * Displays undo and redo buttons with visual feedback.
 * Buttons are disabled when no undo/redo actions are available.
 *
 * Keyboard shortcuts:
 * - Undo: Cmd+Z (Mac) / Ctrl+Z (Windows/Linux)
 * - Redo: Cmd+Shift+Z (Mac) / Ctrl+Shift+Z (Windows/Linux)
 */
export function UndoRedoButtons() {
  const { undo, redo, canUndo, canRedo } = useUndoRedo();
  const { t } = useTranslation();

  return (
    <div className='flex items-center gap-1 px-2'>
      <motion.button
        onClick={() => undo()}
        disabled={!canUndo}
        className={`p-1.5 rounded-md transition-colors ${
          canUndo
            ? 'text-text-secondary hover:bg-hover-bg hover:text-text-primary'
            : 'text-text-tertiary cursor-not-allowed opacity-50'
        }`}
        whileHover={canUndo ? { scale: 1.05 } : {}}
        whileTap={canUndo ? { scale: 0.95 } : {}}
        title={t('actions.undo')}
      >
        <ArrowUturnLeftIcon className='w-4 h-4' />
      </motion.button>

      <motion.button
        onClick={() => redo()}
        disabled={!canRedo}
        className={`p-1.5 rounded-md transition-colors ${
          canRedo
            ? 'text-text-secondary hover:bg-hover-bg hover:text-text-primary'
            : 'text-text-tertiary cursor-not-allowed opacity-50'
        }`}
        whileHover={canRedo ? { scale: 1.05 } : {}}
        whileTap={canRedo ? { scale: 0.95 } : {}}
        title={t('actions.redo')}
      >
        <ArrowUturnRightIcon className='w-4 h-4' />
      </motion.button>
    </div>
  );
}
