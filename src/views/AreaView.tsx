import { useTaskStore } from '../store';
import { useTranslation } from '../i18n';
import TaskList from '../components/TaskList';
import { ViewLayout } from '../components/layouts/ViewLayout';
import { EmptyState } from '../components/EmptyState';

interface AreaViewProps {
  areaId: string;
}

const AreaView: React.FC<AreaViewProps> = ({ areaId }) => {
  const { tasks, projects, areas, toggleTask, updateTask, deleteTask } = useTaskStore();
  const { t } = useTranslation();

  // Find the area
  const area = areas.find((a) => a.id === areaId);

  // Get all projects in this area
  const areaProjects = projects.filter((p) => p.areaId === areaId);
  const projectIds = areaProjects.map((p) => p.id);

  // Get all tasks for this area (both direct tasks and tasks in projects within the area)
  const areaTasks = tasks.filter(
    (task) => !task.completed && (task.areaId === areaId || (task.projectId && projectIds.includes(task.projectId)))
  );

  // If area not found, show error
  if (!area) {
    return (
      <ViewLayout title='Area Not Found' subtitle=''>
        <EmptyState
          icon='🗂️'
          title={t('empty.areaNotFound') || 'Area Not Found'}
          description={t('empty.areaNotFoundDesc') || 'The area you are looking for does not exist.'}
        />
      </ViewLayout>
    );
  }

  return (
    <ViewLayout
      title={area.title}
      subtitle={`${areaTasks.length} ${t('tasks.noTasks')} · ${areaProjects.length} ${t('sidebar.projects') || 'projects'}`}
    >
      {areaTasks.length === 0 ? (
        <EmptyState
          icon='🗂️'
          title={t('empty.noTasksInArea') || 'No tasks in this area'}
          description={t('empty.startAdding')}
        />
      ) : (
        <TaskList
          tasks={areaTasks}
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

export default AreaView;
