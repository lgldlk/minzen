/**
 * Sidebar Navigation Component
 *
 * Main navigation views (Inbox, Today, Upcoming, etc.)
 */

import { motion } from 'framer-motion';
import {
  InboxIcon,
  StarIcon,
  CalendarIcon,
  ClockIcon,
  ArchiveBoxIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import { Task } from '../../types';
import { useTranslation } from '../../i18n';

interface SidebarNavProps {
  activeView: string;
  tasks: Task[];
  onViewChange: (view: string) => void;
}

const views = [
  { id: 'inbox', labelKey: 'views.inbox', icon: InboxIcon },
  { id: 'today', labelKey: 'views.today', icon: StarIcon },
  { id: 'upcoming', labelKey: 'views.upcoming', icon: CalendarIcon },
  { id: 'anytime', labelKey: 'views.anytime', icon: ClockIcon },
  { id: 'someday', labelKey: 'views.someday', icon: ArchiveBoxIcon },
  { id: 'dashboard', labelKey: 'views.dashboard', icon: ChartBarIcon },
];

const SidebarNav: React.FC<SidebarNavProps> = ({ activeView, tasks, onViewChange }) => {
  const { t } = useTranslation();
  const getViewCount = (viewId: string) => {
    // Dashboard doesn't show a count
    if (viewId === 'dashboard') return 0;
    return tasks.filter((t) => t.status === viewId && !t.completed).length;
  };

  return (
    <nav className='px-4 py-6 space-y-1.5'>
      {views.map((view) => {
        const count = getViewCount(view.id);
        return (
          <motion.button
            key={view.id}
            onClick={() => onViewChange(view.id)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-md text-left transition-all duration-normal group border ${
              activeView === view.id
                ? 'bg-nobel-gold/10 border-nobel-gold shadow-sm'
                : 'border-transparent hover:bg-white/40'
            }`}
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className='flex items-center gap-3'>
              <view.icon className='w-5 h-5 opacity-90 text-stone-700' />
              <span
                className={`font-sans font-medium text-[15px] ${activeView === view.id ? 'text-nobel-gold-dark' : 'text-stone-700'}`}
              >
                {t(view.labelKey)}
              </span>
            </div>
            {count > 0 && (
              <motion.span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  activeView === view.id ? 'bg-nobel-gold text-white' : 'bg-stone-200 text-stone-600'
                }`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              >
                {count}
              </motion.span>
            )}
          </motion.button>
        );
      })}
    </nav>
  );
};

export default SidebarNav;
