import { useTaskStore } from '../store';
import { useTranslation } from '../i18n';
import TaskList from '../components/TaskList';
import { ViewLayout } from '../components/layouts/ViewLayout';
import { EmptyState } from '../components/EmptyState';
import { format, startOfDay, addDays, isSameDay, isAfter } from 'date-fns';
import { zhCN, enUS } from 'date-fns/locale';

const UpcomingView: React.FC = () => {
  const { tasks, toggleTask, updateTask, deleteTask } = useTaskStore();
  const { t, language } = useTranslation();

  const upcomingTasks = tasks.filter((task) => task.status === 'upcoming' && !task.completed);

  // Group tasks by date
  const today = startOfDay(new Date());
  const next7Days = Array.from({ length: 7 }, (_, i) => addDays(today, i + 1));

  const tasksWithDueDate = upcomingTasks.filter((task) => task.dueDate);
  const tasksWithoutDueDate = upcomingTasks.filter((task) => !task.dueDate);

  const groupedTasks = next7Days
    .map((day) => ({
      date: day,
      tasks: tasksWithDueDate.filter((task) => task.dueDate && isSameDay(new Date(task.dueDate), day)),
    }))
    .filter((group) => group.tasks.length > 0);

  // Tasks beyond 7 days
  const laterTasks = tasksWithDueDate.filter((task) => {
    if (!task.dueDate) return false;
    const dueDate = new Date(task.dueDate);
    return isAfter(dueDate, addDays(today, 7));
  });

  const totalCount = upcomingTasks.length;

  const dateLocale = language === 'zh' ? zhCN : enUS;

  return (
    <ViewLayout title={t('views.upcoming')} subtitle={`${totalCount} ${t('tasks.noTasks')}`}>
      {upcomingTasks.length === 0 ? (
        <EmptyState icon='📅' title={t('empty.noTasksUpcoming')} description={t('empty.startAdding')} />
      ) : (
        <div className='space-y-8'>
          {/* Grouped by Date */}
          {groupedTasks.map((group) => (
            <div key={group.date.toISOString()}>
              <div className='flex items-center gap-3 mb-4'>
                <h3 className='font-serif text-lg font-semibold text-text-primary'>
                  {format(group.date, 'EEEE, MMM d', { locale: dateLocale })}
                </h3>
                <span className='text-sm font-medium text-text-secondary'>{group.tasks.length}</span>
              </div>
              <TaskList
                tasks={group.tasks}
                onToggle={toggleTask}
                onUpdate={updateTask}
                onDelete={deleteTask}
                enableDrag={true}
                enableSelection={true}
              />
            </div>
          ))}

          {/* Tasks without due date */}
          {tasksWithoutDueDate.length > 0 && (
            <div>
              <div className='flex items-center gap-3 mb-4'>
                <h3 className='font-serif text-lg font-semibold text-text-primary'>{t('dates.noDueDate')}</h3>
                <span className='text-sm font-medium text-text-secondary'>{tasksWithoutDueDate.length}</span>
              </div>
              <TaskList
                tasks={tasksWithoutDueDate}
                onToggle={toggleTask}
                onUpdate={updateTask}
                onDelete={deleteTask}
                enableDrag={true}
                enableSelection={true}
              />
            </div>
          )}

          {/* Later tasks */}
          {laterTasks.length > 0 && (
            <div>
              <div className='flex items-center gap-3 mb-4'>
                <h3 className='font-serif text-lg font-semibold text-stone-900'>{t('views.later')}</h3>
                <span className='text-sm font-medium text-stone-500'>{laterTasks.length}</span>
              </div>
              <TaskList
                tasks={laterTasks}
                onToggle={toggleTask}
                onUpdate={updateTask}
                onDelete={deleteTask}
                enableDrag={true}
                enableSelection={true}
              />
            </div>
          )}
        </div>
      )}
    </ViewLayout>
  );
};

export default UpcomingView;
