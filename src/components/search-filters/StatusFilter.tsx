/**
 * Status Filter Component
 *
 * Multi-select status filter with pill buttons.
 */

import { TaskStatus } from '../../types';
import { CheckCircleIcon } from '@heroicons/react/24/outline';

interface StatusFilterProps {
  selectedStatuses: string[];
  onToggle: (status: string) => void;
}

const statusOptions: TaskStatus[] = ['inbox', 'today', 'upcoming', 'anytime', 'someday'];
const statusNames: Record<TaskStatus, string> = {
  inbox: '收件箱',
  today: '今天',
  upcoming: '即将到来',
  anytime: '随时',
  someday: '将来',
};

const StatusFilter: React.FC<StatusFilterProps> = ({ selectedStatuses, onToggle }) => {
  return (
    <div className='mb-6'>
      <div className='flex items-center gap-2 mb-3'>
        <CheckCircleIcon className='w-5 h-5 text-stone-600' />
        <label className='font-sans text-sm font-semibold text-stone-700'>状态</label>
      </div>
      <div className='flex flex-wrap gap-2'>
        {statusOptions.map((status) => (
          <button
            key={status}
            onClick={() => onToggle(status)}
            className={`px-3 py-1.5 rounded-lg font-sans text-sm transition-all ${
              selectedStatuses.includes(status)
                ? 'bg-nobel-gold text-cream font-semibold'
                : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
            }`}
          >
            {statusNames[status]}
          </button>
        ))}
      </div>
    </div>
  );
};

export default StatusFilter;
