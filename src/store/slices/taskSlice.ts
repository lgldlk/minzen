import { StateCreator } from 'zustand';
import { Task, TaskStatus } from '../../types';
import { nanoid } from 'nanoid';
import toast from 'react-hot-toast';
import { withPersistence, PersistableState } from '../utils/persistenceHelper';
import { validateTask, ValidationError } from '../../utils/validation';
import i18n from '../../i18n';

/**
 * Task Slice State
 */
export interface TaskSlice {
  tasks: Task[];

  // Task CRUD operations
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'position'>) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  toggleTask: (taskId: string) => void;
  reorderTasks: (taskIds: string[]) => void;

  // Task queries
  getTasksByStatus: (status: TaskStatus) => Task[];
  getTasksByProject: (projectId: string) => Task[];
  getTasksByArea: (areaId: string) => Task[];
}

/**
 * Create Task Slice
 *
 * Handles all task-related operations including CRUD and queries.
 * This slice depends on the persistence slice for saving data.
 */
export const createTaskSlice: StateCreator<TaskSlice & PersistableState, [], [], TaskSlice> = (set, get) => ({
  tasks: [],

  addTask: (task) => {
    try {
      // Validate the task before adding
      validateTask(task);

      const newTask: Task = {
        ...task,
        id: nanoid(),
        createdAt: new Date().toISOString(),
        position: get().tasks.length,
      };

      withPersistence(
        set,
        (state) => ({
          tasks: [...state.tasks, newTask],
        }),
        { invalidateSearchCache: true }
      );

      toast.success(i18n.t('notifications.taskCreated'));
    } catch (error) {
      if (error instanceof ValidationError) {
        toast.error(i18n.t('notifications.validationError', { message: error.message }));
      } else {
        toast.error(i18n.t('notifications.taskCreateFailed'));
        console.error('Failed to add task:', error);
      }
    }
  },

  updateTask: (taskId, updates) => {
    try {
      // Validate the updates before applying
      if (Object.keys(updates).length > 0) {
        validateTask(updates);
      }

      withPersistence(
        set,
        (state) => ({
          tasks: state.tasks.map((task) => (task.id === taskId ? { ...task, ...updates } : task)),
        }),
        { invalidateSearchCache: true }
      );
    } catch (error) {
      if (error instanceof ValidationError) {
        toast.error(i18n.t('notifications.validationError', { message: error.message }));
      } else {
        toast.error(i18n.t('notifications.taskUpdateFailed'));
        console.error('Failed to update task:', error);
      }
    }
  },

  deleteTask: (taskId) => {
    withPersistence(
      set,
      (state) => ({
        tasks: state.tasks.filter((task) => task.id !== taskId),
      }),
      { invalidateSearchCache: true }
    );

    toast.success(i18n.t('notifications.taskDeleted'));
  },

  toggleTask: (taskId) => {
    const task = get().tasks.find((t) => t.id === taskId);
    const wasCompleted = task?.completed;

    withPersistence(
      set,
      (state) => ({
        tasks: state.tasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                completed: !task.completed,
                completedAt: !task.completed ? new Date().toISOString() : undefined,
              }
            : task
        ),
      }),
      { invalidateSearchCache: true }
    );

    if (!wasCompleted) {
      toast.success(i18n.t('notifications.taskCompleted'));
    }
  },

  reorderTasks: (taskIds) => {
    withPersistence(
      set,
      (state) => {
        const taskMap = new Map(state.tasks.map((t) => [t.id, t]));
        const reorderedTasks = taskIds
          .map((id, index) => {
            const task = taskMap.get(id);
            if (task) {
              return { ...task, position: index };
            }
            return null;
          })
          .filter((t): t is Task => t !== null);

        const reorderedIds = new Set(taskIds);
        const otherTasks = state.tasks
          .filter((t) => !reorderedIds.has(t.id))
          .map((t, idx) => ({ ...t, position: taskIds.length + idx }));

        return {
          tasks: [...reorderedTasks, ...otherTasks],
        };
      },
      { invalidateSearchCache: true }
    );
  },

  // Queries
  getTasksByStatus: (status) => {
    return get().tasks.filter((task) => task.status === status && !task.completed);
  },

  getTasksByProject: (projectId) => {
    return get().tasks.filter((task) => task.projectId === projectId);
  },

  getTasksByArea: (areaId) => {
    return get().tasks.filter((task) => task.areaId === areaId);
  },
});
