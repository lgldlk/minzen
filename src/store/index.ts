import { create } from 'zustand';
import { temporal } from 'zundo';
import { createTaskSlice, TaskSlice } from './slices/taskSlice';
import { createProjectSlice, ProjectSlice } from './slices/projectSlice';
import { createAreaSlice, AreaSlice } from './slices/areaSlice';
import { createTagSlice, TagSlice } from './slices/tagSlice';
import { createUISlice, UISlice } from './slices/uiSlice';
import { createPersistenceSlice, PersistenceSlice } from './slices/persistenceSlice';
import { createSettingsSlice, SettingsSlice } from './slices/settingsSlice';

/**
 * Combined Task Store
 *
 * Merges all slices into a single store for Minzen.
 * Each slice handles a specific domain of the application.
 */
export type TaskStore = TaskSlice & ProjectSlice & AreaSlice & TagSlice & UISlice & PersistenceSlice & SettingsSlice;

/**
 * Throttle helper function for history snapshots
 */
function throttle<T extends (...args: never[]) => unknown>(func: T, wait: number): T {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return ((...args: Parameters<T>) => {
    if (timeout) return;
    timeout = setTimeout(() => {
      func(...args);
      timeout = null;
    }, wait);
  }) as T;
}

/**
 * Global Task Store Instance with Undo/Redo Support
 *
 * This store combines multiple domain-specific slices and wraps them with
 * zundo's temporal middleware for undo/redo functionality.
 *
 * Undo/Redo Configuration:
 * - Keeps 50 history states
 * - Only tracks tasks, projects, areas, and tags (not UI or settings)
 * - Throttles snapshots to 300ms to avoid performance issues
 */
export const useTaskStore = create<TaskStore>()(
  temporal(
    (...args) => ({
      ...createTaskSlice(...args),
      ...createProjectSlice(...args),
      ...createAreaSlice(...args),
      ...createTagSlice(...args),
      ...createUISlice(...args),
      ...createPersistenceSlice(...args),
      ...createSettingsSlice(...args),
    }),
    {
      limit: 50, // Keep 50 history states
      partialize: (state) => {
        // Only track these slices in history (exclude UI and settings)
        const { tasks, projects, areas, tags } = state;
        return { tasks, projects, areas, tags };
      },
      equality: (pastState, currentState) => {
        // Fast shallow equality check to avoid unnecessary snapshots
        // Only compares reference equality of tracked slices (tasks, projects, areas, tags)
        // This is safe because Zustand ensures immutability - any change creates new references
        if (pastState === currentState) return true;

        return (
          pastState.tasks === currentState.tasks &&
          pastState.projects === currentState.projects &&
          pastState.areas === currentState.areas &&
          pastState.tags === currentState.tags
        );
      },
      handleSet: (handleSet) =>
        // Throttle history snapshots to avoid performance issues
        throttle<typeof handleSet>((state) => {
          handleSet(state);
        }, 300),
    }
  )
);

// Re-export types for convenience
export type { TaskSlice, ProjectSlice, AreaSlice, TagSlice, UISlice, PersistenceSlice, SettingsSlice };
