import React, { memo, useMemo, useCallback } from 'react';
import { List } from 'react-window';
import { Task } from '../types';
import TaskItem from './TaskItem';
import { useTaskStore } from '../store';

/**
 * VirtualizedTaskList Component
 *
 * Optimized task list for rendering large numbers of tasks.
 * Uses react-window v2 for virtual scrolling to maintain 60fps even with 1000+ tasks.
 *
 * Only renders visible tasks + buffer, drastically reducing DOM nodes.
 */
interface VirtualizedTaskListProps {
  tasks: Task[];
  onToggle: (taskId: string) => void;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
  height?: number;
  rowHeight?: number;
}

/**
 * Individual task row props for react-window v2
 */
interface TaskRowComponentProps {
  task: Task;
  isSelected: boolean;
  onToggle: (taskId: string) => void;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
  toggleTaskSelection: (taskId: string) => void;
}

/**
 * Individual task row component
 * Memoized to prevent unnecessary re-renders
 */
const TaskRowComponent = memo<TaskRowComponentProps>(
  ({ task, isSelected, onToggle, onUpdate, onDelete, toggleTaskSelection }) => {
    const handleClick = useCallback(
      (e: React.MouseEvent) => {
        if (e.shiftKey) {
          e.preventDefault();
          toggleTaskSelection(task.id);
        }
      },
      [task.id, toggleTaskSelection]
    );

    return (
      <div onClick={handleClick} className={`px-2 ${isSelected ? 'ring-2 ring-nobel-gold rounded-xl' : ''}`}>
        {isSelected && (
          <div className='absolute left-4 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-nobel-gold z-20' />
        )}
        <TaskItem task={task} onToggle={onToggle} onUpdate={onUpdate} onDelete={onDelete} />
      </div>
    );
  }
);

TaskRowComponent.displayName = 'TaskRowComponent';

/**
 * Virtualized task list component
 */
const VirtualizedTaskList: React.FC<VirtualizedTaskListProps> = ({
  tasks,
  onToggle,
  onUpdate,
  onDelete,
  height = 800,
  rowHeight = 80,
}) => {
  const { selectedTaskIds, toggleTaskSelection } = useTaskStore();

  // Sort tasks by position
  const sortedTasks = useMemo(() => [...tasks].sort((a, b) => a.position - b.position), [tasks]);

  // Memoize row props to prevent recreation
  const rowProps = useMemo(
    () => ({
      selectedTaskIds,
      toggleTaskSelection,
      onToggle,
      onUpdate,
      onDelete,
      tasks: sortedTasks,
    }),
    [selectedTaskIds, toggleTaskSelection, onToggle, onUpdate, onDelete, sortedTasks]
  );

  if (sortedTasks.length === 0) {
    return null;
  }

  return (
    <List
      defaultHeight={height}
      rowCount={sortedTasks.length}
      rowHeight={rowHeight}
      rowComponent={(props) => {
        const task = rowProps.tasks[props.index];
        if (!task) return <div />;

        return (
          <TaskRowComponent
            task={task}
            isSelected={rowProps.selectedTaskIds.has(task.id)}
            onToggle={rowProps.onToggle}
            onUpdate={rowProps.onUpdate}
            onDelete={rowProps.onDelete}
            toggleTaskSelection={rowProps.toggleTaskSelection}
          />
        );
      }}
      rowProps={rowProps}
      className='scrollbar-thin scrollbar-thumb-stone-300 scrollbar-track-transparent'
    />
  );
};

export default memo(VirtualizedTaskList);
