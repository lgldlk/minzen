import { useTaskStore } from '../store';
import { useTranslation } from '../i18n';
import TaskList from '../components/TaskList';
import { ViewLayout } from '../components/layouts/ViewLayout';
import { EmptyState } from '../components/EmptyState';
import { format, isToday } from 'date-fns';

const TodayView: React.FC = () => {
  const { tasks, toggleTask, updateTask, deleteTask } = useTaskStore();
  const { t } = useTranslation();

  const todayTasks = tasks.filter(
    (task) => !task.completed && (task.status === 'today' || (task.dueDate && isToday(new Date(task.dueDate))))
  );

  const overdueTasks = tasks.filter(
    (task) => !task.completed && task.dueDate && new Date(task.dueDate) < new Date() && !isToday(new Date(task.dueDate))
  );

  return (
    <ViewLayout title={t('views.today')} subtitle={format(new Date(), 'EEEE, MMMM d')}>
      {/* Overdue Section */}
      {overdueTasks.length > 0 && (
        <div className='mb-8'>
          <div className='flex items-center gap-3 mb-4'>
            <h3 className='font-serif text-xl font-semibold text-alert-red'>{t('dates.overdue')}</h3>
            <span className='text-sm font-medium text-alert-red'>{overdueTasks.length}</span>
          </div>
          <TaskList
            tasks={overdueTasks}
            onToggle={toggleTask}
            onUpdate={updateTask}
            onDelete={deleteTask}
            enableDrag={false}
            enableSelection={true}
          />
        </div>
      )}

      {/* Today Section */}
      {todayTasks.length === 0 && overdueTasks.length === 0 ? (
        <EmptyState icon='⭐' title={t('empty.noTasksToday')} description={t('empty.startAdding')} />
      ) : (
        <>
          {todayTasks.length > 0 && (
            <div>
              <div className='flex items-center gap-3 mb-4'>
                <h3 className='font-serif text-xl font-semibold text-text-primary'>{t('views.today')}</h3>
                <span className='text-sm font-medium text-text-secondary'>{todayTasks.length}</span>
              </div>
              <TaskList
                tasks={todayTasks}
                onToggle={toggleTask}
                onUpdate={updateTask}
                onDelete={deleteTask}
                enableDrag={true}
                enableSelection={true}
              />
            </div>
          )}
        </>
      )}
    </ViewLayout>
  );
};

export default TodayView;
