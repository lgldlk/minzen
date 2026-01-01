import { motion } from 'framer-motion';
import { useState, useCallback, memo } from 'react';
import { Task } from '../types';
import Checkbox from './Checkbox';
import { format } from 'date-fns';
import { TaskDetailModal } from './task-detail';

interface TaskItemProps {
  task: Task;
  onToggle: (taskId: string) => void;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const handleTitleSubmit = useCallback(() => {
    if (editedTitle.trim() && editedTitle !== task.title) {
      onUpdate(task.id, { title: editedTitle.trim() });
    } else {
      setEditedTitle(task.title);
    }
    setIsEditing(false);
  }, [editedTitle, task.title, task.id, onUpdate]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleTitleSubmit();
      } else if (e.key === 'Escape') {
        setEditedTitle(task.title);
        setIsEditing(false);
      }
    },
    [handleTitleSubmit, task.title]
  );

  const handleCardClick = useCallback(() => {
    setIsDetailModalOpen(true);
  }, []);

  const handleToggle = useCallback(() => {
    onToggle(task.id);
  }, [onToggle, task.id]);

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onDelete(task.id);
    },
    [onDelete, task.id]
  );

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -100 }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 30,
        }}
        className='group relative mb-3'
      >
        <div
          className='card-premium flex items-start gap-4 py-4 px-5 cursor-pointer bg-white rounded-xl shadow-premium-sm border border-stone-200 hover:shadow-premium-md hover:border-nobel-gold/50 transition-all duration-300'
          onClick={handleCardClick}
        >
          {/* Checkbox */}
          <div className='mt-0.5' onClick={(e) => e.stopPropagation()}>
            <Checkbox checked={task.completed} onChange={handleToggle} />
          </div>

          {/* Task Content */}
          <div className='flex-1 min-w-0'>
            {isEditing ? (
              <input
                type='text'
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                onBlur={handleTitleSubmit}
                onKeyDown={handleKeyDown}
                onClick={(e) => e.stopPropagation()}
                className='w-full font-sans text-base bg-transparent border-none outline-none focus:outline-none text-stone-900'
                autoFocus
              />
            ) : (
              <motion.div
                className={`font-sans text-base font-normal ${task.completed ? 'text-stone-400 line-through' : 'text-stone-900'}`}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true);
                }}
                animate={{
                  opacity: task.completed ? 0.6 : 1,
                }}
                transition={{ duration: 0.3 }}
              >
                {task.title}
              </motion.div>
            )}

            {/* Preview metadata */}
            {(task.notes || task.dueDate || (task.tags && task.tags.length > 0)) && (
              <div className='flex items-center gap-3 mt-1 text-xs text-stone-400'>
                {task.notes && <span className='truncate max-w-[200px]'>{task.notes}</span>}
                {task.dueDate && (
                  <span className='flex items-center gap-1'>
                    <span>📅</span>
                    <span>{format(new Date(task.dueDate), 'MMM d')}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Due Date Indicator (Context-aware) */}
          {task.dueDate && (
            <div className='font-sans text-xs font-medium text-stone-500'>
              {format(new Date(task.dueDate), 'MMM d')}
            </div>
          )}
        </div>

        {/* Hover Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className='absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200'
        >
          <button
            onClick={handleDelete}
            className='p-2 rounded-md transition-all duration-200 bg-transparent hover:bg-alert-red/10 group/delete'
            title='Delete task'
          >
            <svg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'>
              <path
                d='M4 4L12 12M4 12L12 4'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
                className='text-alert-red'
              />
            </svg>
          </button>
        </motion.div>
      </motion.div>

      {/* Task Detail Modal */}
      <TaskDetailModal task={task} isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} />
    </>
  );
};

// Memoize component to prevent unnecessary re-renders
export default memo(TaskItem);
