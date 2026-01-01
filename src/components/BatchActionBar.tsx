import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '../store';
import { TrashIcon, CheckIcon, ArrowRightIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { TaskStatus } from '../types';

const statusOptions: { id: TaskStatus; label: string }[] = [
  { id: 'inbox', label: 'Inbox' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'anytime', label: 'Anytime' },
  { id: 'someday', label: 'Someday' },
];

const BatchActionBar: React.FC = () => {
  const { selectedTaskIds, clearSelection, batchDeleteTasks, batchCompleteTasks, batchMoveTasks } = useTaskStore();
  const [showMoveMenu, setShowMoveMenu] = useState(false);

  const count = selectedTaskIds.size;

  if (count === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        className='fixed bottom-6 left-1/2 z-40'
        initial={{ opacity: 0, y: 20, x: '-50%' }}
        animate={{ opacity: 1, y: 0, x: '-50%' }}
        exit={{ opacity: 0, y: 20, x: '-50%' }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      >
        <div className='flex items-center gap-2 bg-stone-900 text-white px-4 py-3 rounded-xl shadow-2xl'>
          {/* Selection Count */}
          <span className='font-sans text-sm font-medium px-3 py-1 bg-white/10 rounded-md'>已选择 {count} 项</span>

          {/* Divider */}
          <div className='w-px h-6 bg-white/20' />

          {/* Complete Button */}
          <motion.button
            onClick={batchCompleteTasks}
            className='flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-white/10 transition-colors'
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <CheckIcon className='w-4 h-4' />
            <span className='font-sans text-sm'>完成</span>
          </motion.button>

          {/* Move Button */}
          <div className='relative'>
            <motion.button
              onClick={() => setShowMoveMenu(!showMoveMenu)}
              className='flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-white/10 transition-colors'
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <ArrowRightIcon className='w-4 h-4' />
              <span className='font-sans text-sm'>移动</span>
            </motion.button>

            {/* Move Menu */}
            <AnimatePresence>
              {showMoveMenu && (
                <motion.div
                  className='absolute bottom-full left-0 mb-2 w-36 bg-white rounded-lg shadow-xl border border-stone-100 overflow-hidden py-1'
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                >
                  {statusOptions.map((status) => (
                    <button
                      key={status.id}
                      onClick={() => {
                        batchMoveTasks(status.id);
                        setShowMoveMenu(false);
                      }}
                      className='w-full px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-50 transition-colors'
                    >
                      {status.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Delete Button */}
          <motion.button
            onClick={batchDeleteTasks}
            className='flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-red-500/20 text-red-400 transition-colors'
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <TrashIcon className='w-4 h-4' />
            <span className='font-sans text-sm'>删除</span>
          </motion.button>

          {/* Divider */}
          <div className='w-px h-6 bg-white/20' />

          {/* Clear Selection */}
          <motion.button
            onClick={clearSelection}
            className='p-1.5 rounded-md hover:bg-white/10 transition-colors'
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <XMarkIcon className='w-4 h-4' />
          </motion.button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BatchActionBar;
