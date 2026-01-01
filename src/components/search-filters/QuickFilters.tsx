/**
 * Quick Filters Component
 *
 * Boolean filters for completed, hasDueDate, hasNotes, hasChecklist.
 */

import { CalendarIcon } from '@heroicons/react/24/outline';

interface QuickFiltersProps {
  completed?: boolean;
  hasDueDate?: boolean;
  hasNotes?: boolean;
  hasChecklist?: boolean;
  onToggleCompleted: (value: boolean | undefined) => void;
  onToggleDueDate: (value: boolean | undefined) => void;
  onToggleNotes: (value: boolean | undefined) => void;
  onToggleChecklist: (value: boolean | undefined) => void;
}

const QuickFilters: React.FC<QuickFiltersProps> = ({
  completed,
  hasDueDate,
  hasNotes,
  hasChecklist,
  onToggleCompleted,
  onToggleDueDate,
  onToggleNotes,
  onToggleChecklist,
}) => {
  return (
    <div className='mb-6'>
      <div className='flex items-center gap-2 mb-3'>
        <CalendarIcon className='w-5 h-5 text-stone-600' />
        <label className='font-sans text-sm font-semibold text-stone-700'>快速过滤</label>
      </div>
      <div className='space-y-2'>
        <label className='flex items-center gap-2 p-2 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors'>
          <input
            type='checkbox'
            checked={completed === true}
            onChange={(e) => onToggleCompleted(e.target.checked ? true : undefined)}
            className='w-4 h-4 text-nobel-gold border-stone-300 rounded focus:ring-nobel-gold'
          />
          <span className='font-sans text-sm text-stone-800'>仅显示已完成</span>
        </label>
        <label className='flex items-center gap-2 p-2 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors'>
          <input
            type='checkbox'
            checked={hasDueDate === true}
            onChange={(e) => onToggleDueDate(e.target.checked ? true : undefined)}
            className='w-4 h-4 text-nobel-gold border-stone-300 rounded focus:ring-nobel-gold'
          />
          <span className='font-sans text-sm text-stone-800'>有截止日期</span>
        </label>
        <label className='flex items-center gap-2 p-2 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors'>
          <input
            type='checkbox'
            checked={hasNotes === true}
            onChange={(e) => onToggleNotes(e.target.checked ? true : undefined)}
            className='w-4 h-4 text-nobel-gold border-stone-300 rounded focus:ring-nobel-gold'
          />
          <span className='font-sans text-sm text-stone-800'>有备注</span>
        </label>
        <label className='flex items-center gap-2 p-2 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors'>
          <input
            type='checkbox'
            checked={hasChecklist === true}
            onChange={(e) => onToggleChecklist(e.target.checked ? true : undefined)}
            className='w-4 h-4 text-nobel-gold border-stone-300 rounded focus:ring-nobel-gold'
          />
          <span className='font-sans text-sm text-stone-800'>有检查清单</span>
        </label>
      </div>
    </div>
  );
};

export default QuickFilters;
