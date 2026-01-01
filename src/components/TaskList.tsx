import { useMemo, memo } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AnimatePresence } from 'framer-motion';
import { Task } from '../types';
import TaskItem from './TaskItem';
import { useTaskStore } from '../store';
import VirtualizedTaskList from './VirtualizedTaskList';

const VIRTUALIZATION_THRESHOLD = 50; // Switch to virtualized rendering when tasks exceed this number

interface TaskListProps {
  tasks: Task[];
  onToggle: (taskId: string) => void;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
  enableDrag?: boolean;
  enableSelection?: boolean;
}

interface SortableTaskItemProps {
  task: Task;
  onToggle: (taskId: string) => void;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
  enableSelection?: boolean;
}

const SortableTaskItem: React.FC<SortableTaskItemProps> = ({ task, onToggle, onUpdate, onDelete, enableSelection }) => {
  const { selectedTaskIds, toggleTaskSelection } = useTaskStore();
  const isSelected = selectedTaskIds.has(task.id);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 'auto',
  };

  const handleClick = (e: React.MouseEvent) => {
    if (enableSelection && e.shiftKey) {
      e.preventDefault();
      toggleTaskSelection(task.id);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      onClick={handleClick}
      className={`relative ${isSelected ? 'ring-2 ring-nobel-gold rounded-xl' : ''}`}
    >
      {/* Drag Handle - More visible by default */}
      <div
        {...listeners}
        className='absolute left-0 top-0 bottom-0 w-6 cursor-grab active:cursor-grabbing flex items-center justify-center opacity-30 hover:opacity-100 transition-opacity z-10'
        title='Drag to reorder'
      >
        <div className='flex flex-col gap-0.5'>
          <div className='w-1 h-1 rounded-full bg-stone-400' />
          <div className='w-1 h-1 rounded-full bg-stone-400' />
          <div className='w-1 h-1 rounded-full bg-stone-400' />
        </div>
      </div>

      {/* Selection indicator */}
      {isSelected && (
        <div className='absolute left-2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-nobel-gold z-20' />
      )}

      <TaskItem task={task} onToggle={onToggle} onUpdate={onUpdate} onDelete={onDelete} />
    </div>
  );
};

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  onToggle,
  onUpdate,
  onDelete,
  enableDrag = true,
  enableSelection = true,
}) => {
  const { reorderTasks } = useTaskStore();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Minimum drag distance before activation
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = tasks.findIndex((t) => t.id === active.id);
      const newIndex = tasks.findIndex((t) => t.id === over.id);

      const newOrder = arrayMove(tasks, oldIndex, newIndex);
      reorderTasks(newOrder.map((t) => t.id));
    }
  };

  // Sort tasks by position (memoized to prevent re-sorting on every render)
  const sortedTasks = useMemo(() => [...tasks].sort((a, b) => a.position - b.position), [tasks]);

  // Smart virtualization: auto-switch to virtualized list when task count exceeds threshold
  const shouldUseVirtualization = sortedTasks.length > VIRTUALIZATION_THRESHOLD;

  // Use virtualized list for large task counts (drag and drop disabled in virtualized mode for performance)
  if (shouldUseVirtualization) {
    return <VirtualizedTaskList tasks={sortedTasks} onToggle={onToggle} onUpdate={onUpdate} onDelete={onDelete} />;
  }

  if (!enableDrag) {
    return (
      <AnimatePresence mode='popLayout'>
        {sortedTasks.map((task) => (
          <TaskItem key={task.id} task={task} onToggle={onToggle} onUpdate={onUpdate} onDelete={onDelete} />
        ))}
      </AnimatePresence>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={sortedTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <AnimatePresence mode='popLayout'>
          {sortedTasks.map((task) => (
            <SortableTaskItem
              key={task.id}
              task={task}
              onToggle={onToggle}
              onUpdate={onUpdate}
              onDelete={onDelete}
              enableSelection={enableSelection}
            />
          ))}
        </AnimatePresence>
      </SortableContext>
    </DndContext>
  );
};

export default memo(TaskList);
