/**
 * Task Detail Footer
 *
 * Footer section with metadata, delete button, and action buttons.
 */

import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { TrashIcon } from '@heroicons/react/24/outline';

interface TaskDetailFooterProps {
  createdAt: string;
  completedAt?: string;
  showDeleteConfirm: boolean;
  canSave: boolean;
  onDelete: () => void;
  onCancel: () => void;
  onSave: () => void;
}

const TaskDetailFooter: React.FC<TaskDetailFooterProps> = ({
  createdAt,
  completedAt,
  showDeleteConfirm,
  canSave,
  onDelete,
  onCancel,
  onSave,
}) => {
  return (
    <>
      {/* Task Metadata */}
      <div className='mb-6 font-sans text-xs text-stone-400'>
        Created: {format(new Date(createdAt), 'MMM d, yyyy h:mm a')}
        {completedAt && <> • Completed: {format(new Date(completedAt), 'MMM d, yyyy h:mm a')}</>}
      </div>

      {/* Actions */}
      <div className='flex items-center justify-between pt-6 border-t border-stone-200'>
        <div className='flex gap-3'>
          <motion.button
            type='button'
            onClick={onDelete}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-sans text-sm font-medium transition-all ${
              showDeleteConfirm ? 'bg-alert-red text-white' : 'text-alert-red'
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <TrashIcon className='w-4 h-4' />
            <span>{showDeleteConfirm ? 'Click to confirm' : 'Delete'}</span>
          </motion.button>
        </div>

        <div className='flex gap-3'>
          <div className='font-sans text-xs self-center mr-2 text-stone-400'>
            <kbd className='px-1.5 py-0.5 rounded font-mono text-xs bg-stone-100'>⌘</kbd>
            <span className='mx-0.5'>+</span>
            <kbd className='px-1.5 py-0.5 rounded font-mono text-xs bg-stone-100'>Enter</kbd>
          </div>
          <button type='button' onClick={onCancel} className='btn-ghost'>
            Cancel
          </button>
          <motion.button
            type='button'
            onClick={onSave}
            className='btn-primary'
            disabled={!canSave}
            whileHover={{ scale: canSave ? 1.02 : 1 }}
            whileTap={{ scale: canSave ? 0.98 : 1 }}
          >
            Save
          </motion.button>
        </div>
      </div>
    </>
  );
};

export default TaskDetailFooter;
