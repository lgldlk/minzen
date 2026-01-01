import { memo, useMemo } from 'react';
import { Task } from '../../types';
import { useTaskStore } from '../../store';
import TaskList from '../TaskList';
import { EmptyState } from '../EmptyState';
import SectionHeader from './SectionHeader';

/**
 * FilteredTaskView Component
 *
 * Generic component for displaying filtered task lists.
 * Reduces code duplication across view components.
 */
interface FilteredTaskViewProps {
  title?: string;
  showHeader?: boolean;
  showCount?: boolean;
  filter: (task: Task) => boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: string;
  enableDrag?: boolean;
  enableSelection?: boolean;
  className?: string;
}

const FilteredTaskView: React.FC<FilteredTaskViewProps> = ({
  title,
  showHeader = true,
  showCount = true,
  filter,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  enableDrag = true,
  enableSelection = true,
  className = '',
}) => {
  const { tasks, toggleTask, updateTask, deleteTask } = useTaskStore();

  // Filter and memoize tasks
  const filteredTasks = useMemo(() => tasks.filter(filter), [tasks, filter]);

  // Empty state
  if (filteredTasks.length === 0) {
    if (emptyTitle && emptyDescription) {
      return <EmptyState icon={emptyIcon || '📋'} title={emptyTitle} description={emptyDescription} />;
    }
    return null;
  }

  return (
    <div className={className}>
      {showHeader && title && <SectionHeader title={title} count={showCount ? filteredTasks.length : undefined} />}
      <TaskList
        tasks={filteredTasks}
        onToggle={toggleTask}
        onUpdate={updateTask}
        onDelete={deleteTask}
        enableDrag={enableDrag}
        enableSelection={enableSelection}
      />
    </div>
  );
};

export default memo(FilteredTaskView);
