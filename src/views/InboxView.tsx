import { useTaskStore } from '../store';
import { useTranslation } from '../i18n';
import TaskList from '../components/TaskList';
import { ViewLayout } from '../components/layouts/ViewLayout';
import { EmptyState } from '../components/EmptyState';

const InboxView: React.FC = () => {
  const { tasks, toggleTask, updateTask, deleteTask } = useTaskStore();
  const { t } = useTranslation();

  const inboxTasks = tasks.filter((task) => task.status === 'inbox' && !task.completed);

  return (
    <ViewLayout title={t('views.inbox')} subtitle={`${inboxTasks.length} ${t('tasks.noTasks')}`}>
      {inboxTasks.length === 0 ? (
        <EmptyState icon='📥' title={t('empty.noTasksInbox')} description={t('empty.startAdding')} />
      ) : (
        <TaskList
          tasks={inboxTasks}
          onToggle={toggleTask}
          onUpdate={updateTask}
          onDelete={deleteTask}
          enableDrag={true}
          enableSelection={true}
        />
      )}
    </ViewLayout>
  );
};

export default InboxView;
