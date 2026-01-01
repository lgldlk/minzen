import { useTaskStore } from '../store';
import { useTranslation } from '../i18n';
import TaskList from '../components/TaskList';
import { ViewLayout } from '../components/layouts/ViewLayout';
import { EmptyState } from '../components/EmptyState';

interface ProjectViewProps {
  projectId: string;
}

const ProjectView: React.FC<ProjectViewProps> = ({ projectId }) => {
  const { tasks, projects, toggleTask, updateTask, deleteTask } = useTaskStore();
  const { t } = useTranslation();

  // Find the project
  const project = projects.find((p) => p.id === projectId);

  // Get all tasks for this project (excluding completed)
  const projectTasks = tasks.filter((task) => task.projectId === projectId && !task.completed);

  // If project not found, show error
  if (!project) {
    return (
      <ViewLayout title='Project Not Found' subtitle=''>
        <EmptyState
          icon='📁'
          title={t('empty.projectNotFound') || 'Project Not Found'}
          description={t('empty.projectNotFoundDesc') || 'The project you are looking for does not exist.'}
        />
      </ViewLayout>
    );
  }

  const subtitleParts = [];
  if (project.notes) {
    subtitleParts.push(project.notes);
  }
  subtitleParts.push(`${projectTasks.length} ${t('tasks.noTasks')}`);

  return (
    <ViewLayout title={project.title} subtitle={subtitleParts.join(' · ')}>
      {projectTasks.length === 0 ? (
        <EmptyState
          icon='📁'
          title={t('empty.noTasksInProject') || 'No tasks in this project'}
          description={t('empty.startAdding')}
        />
      ) : (
        <TaskList
          tasks={projectTasks}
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

export default ProjectView;
