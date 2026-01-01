/**
 * Task Detail Header
 *
 * Header section with title input, completion checkbox, and tags display.
 */

import { useRef, useEffect } from 'react';
import { CheckIcon } from '@heroicons/react/24/outline';
import { Tag } from '../../types';
import { getTagStyles } from '../TagManager';

interface TaskDetailHeaderProps {
  title: string;
  completed: boolean;
  tags: Tag[];
  isOpen: boolean;
  onTitleChange: (title: string) => void;
  onToggleComplete: () => void;
}

const TaskDetailHeader: React.FC<TaskDetailHeaderProps> = ({
  title,
  completed,
  tags,
  isOpen,
  onTitleChange,
  onToggleComplete,
}) => {
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => titleInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  return (
    <div className='flex items-start gap-4 mb-6'>
      <div
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${
          completed ? 'bg-nobel-gold border-nobel-gold' : 'border-stone-300 hover:border-nobel-gold'
        }`}
        onClick={onToggleComplete}
      >
        {completed && <CheckIcon className='w-3.5 h-3.5 text-white' strokeWidth={3} />}
      </div>
      <div className='flex-1'>
        <input
          ref={titleInputRef}
          type='text'
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          className={`w-full font-serif text-2xl font-semibold bg-transparent border-none outline-none ${
            completed ? 'text-stone-400 line-through' : 'text-stone-900'
          }`}
          placeholder='Task title'
        />

        {/* Tags display */}
        {tags.length > 0 && (
          <div className='flex flex-wrap gap-1.5 mt-2'>
            {tags.map((tag) => {
              const styles = getTagStyles(tag.color);
              return (
                <span
                  key={tag.id}
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${styles.bg} ${styles.text}`}
                >
                  {tag.name}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskDetailHeader;
