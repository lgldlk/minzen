/**
 * Confirmation Dialog Component
 *
 * A modal dialog for confirming destructive actions.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = '确认',
  cancelLabel = '取消',
  onConfirm,
  onCancel,
  danger = false,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className='fixed inset-0 bg-black/50 z-50'
          />

          {/* Dialog */}
          <div className='fixed inset-0 flex items-center justify-center z-50 pointer-events-none'>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className='bg-white rounded-lg shadow-2xl max-w-md w-full mx-4 pointer-events-auto'
            >
              {/* Header */}
              <div className='p-6 pb-4'>
                <div className='flex items-start gap-4'>
                  {danger && (
                    <div className='flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center'>
                      <ExclamationTriangleIcon className='w-6 h-6 text-red-600' />
                    </div>
                  )}
                  <div className='flex-1'>
                    <h3 className='font-serif text-xl font-bold text-stone-900 mb-2'>{title}</h3>
                    <p className='font-sans text-sm text-stone-600'>{message}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className='px-6 py-4 bg-stone-50 rounded-b-lg flex justify-end gap-3'>
                <button
                  onClick={onCancel}
                  className='px-4 py-2 font-sans text-sm font-medium text-stone-700 bg-white border border-stone-300 rounded-md hover:bg-stone-50 transition-colors'
                >
                  {cancelLabel}
                </button>
                <button
                  onClick={() => {
                    onConfirm();
                    onCancel();
                  }}
                  className={`px-4 py-2 font-sans text-sm font-medium rounded-md transition-colors ${
                    danger
                      ? 'text-white bg-red-600 hover:bg-red-700'
                      : 'text-white bg-nobel-gold hover:bg-nobel-gold-dark'
                  }`}
                >
                  {confirmLabel}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
