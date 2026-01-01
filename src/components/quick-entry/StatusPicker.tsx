/**
 * Status Picker Component
 *
 * Reusable status selector with dropdown menu.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { TaskStatus } from '../../types';
import { CalendarIcon, InboxIcon, StarIcon, ClockIcon, ArchiveBoxIcon } from '@heroicons/react/24/outline';

export const statusOptions: { id: TaskStatus; label: string; icon: React.ElementType }[] = [
  { id: 'inbox', label: 'Inbox', icon: InboxIcon },
  { id: 'today', label: 'Today', icon: StarIcon },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarIcon },
  { id: 'anytime', label: 'Anytime', icon: ClockIcon },
  { id: 'someday', label: 'Someday', icon: ArchiveBoxIcon },
];

interface StatusPickerProps {
  status: TaskStatus;
  isOpen: boolean;
  onChange: (status: TaskStatus) => void;
  onToggle: () => void;
}

const StatusPicker: React.FC<StatusPickerProps> = ({ status, isOpen, onChange, onToggle }) => {
  const currentStatusOption = statusOptions.find((opt) => opt.id === status) || statusOptions[0];
  const StatusIcon = currentStatusOption.icon;

  return (
    <div className='relative'>
      <motion.button
        type='button'
        onClick={onToggle}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
          status !== 'inbox' ? 'bg-stone-100 text-stone-800' : 'text-stone-500 hover:bg-stone-100 hover:text-stone-700'
        }`}
      >
        <StatusIcon className='w-4 h-4' />
        <span>{currentStatusOption.label}</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className='absolute bottom-full left-0 mb-2 w-40 bg-white rounded-lg shadow-xl border border-stone-100 overflow-hidden py-1 z-50'
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
          >
            {statusOptions.map((opt) => (
              <button
                key={opt.id}
                type='button'
                onClick={() => {
                  onChange(opt.id);
                  onToggle();
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left transition-colors ${
                  status === opt.id ? 'bg-stone-50 text-stone-900' : 'text-stone-600 hover:bg-stone-50'
                }`}
              >
                <opt.icon className='w-4 h-4' />
                {opt.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StatusPicker;
