import { motion } from 'framer-motion';
import { useTaskStore } from '../store';
import { ViewLayout } from '../components/layouts/ViewLayout';
import { EmptyState } from '../components/EmptyState';
import { format, parseISO } from 'date-fns';

const LogbookView: React.FC = () => {
  const { tasks } = useTaskStore();

  const completedTasks = tasks
    .filter((task) => task.completed)
    .sort((a, b) => {
      const dateA = a.completedAt ? new Date(a.completedAt).getTime() : 0;
      const dateB = b.completedAt ? new Date(b.completedAt).getTime() : 0;
      return dateB - dateA; // Most recent first
    });

  // Group by date
  const groupedTasks = completedTasks.reduce(
    (acc, task) => {
      const date = task.completedAt ? format(parseISO(task.completedAt), 'yyyy-MM-dd') : 'Unknown';
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(task);
      return acc;
    },
    {} as Record<string, typeof completedTasks>
  );

  return (
    <ViewLayout
      title='Logbook'
      subtitle={`${completedTasks.length} completed ${completedTasks.length === 1 ? 'task' : 'tasks'}`}
      className='py-24'
    >
      {completedTasks.length === 0 ? (
        <EmptyState icon='✅' title='No completed tasks yet' description='Complete some tasks to see them here' />
      ) : (
        <div className='space-y-12'>
          {Object.entries(groupedTasks).map(([date, tasks]) => (
            <div key={date}>
              <h3 className='font-serif text-xl font-semibold mb-4 text-stone-900'>
                {date !== 'Unknown' ? format(parseISO(date), 'EEEE, MMMM d, yyyy') : 'Unknown Date'}
              </h3>
              <div className='space-y-3'>
                {tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='flex items-center gap-4 py-4 px-5 rounded-lg bg-white border border-stone-200 shadow-sm'
                  >
                    <div className='flex items-center justify-center w-6 h-6 rounded-full bg-nobel-gold'>
                      <svg width='14' height='14' viewBox='0 0 14 14' fill='none' xmlns='http://www.w3.org/2000/svg'>
                        <path
                          d='M2 7L5.5 10.5L12 3.5'
                          stroke='white'
                          strokeWidth='2'
                          strokeLinecap='round'
                          strokeLinejoin='round'
                        />
                      </svg>
                    </div>
                    <div className='flex-1'>
                      <div className='font-sans text-base line-through text-stone-500'>{task.title}</div>
                      {task.notes && <div className='font-sans text-sm mt-1 text-stone-400'>{task.notes}</div>}
                    </div>
                    {task.completedAt && (
                      <div className='font-sans text-xs font-medium text-stone-500'>
                        {format(parseISO(task.completedAt), 'h:mm a')}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </ViewLayout>
  );
};

export default LogbookView;
