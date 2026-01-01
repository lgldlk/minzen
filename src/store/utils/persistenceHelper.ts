/**
 * Persistence Helper Utilities
 *
 * Provides type-safe wrappers for state persistence operations.
 * Eliminates the need for 'any' type casts in store slices.
 */

import { Task, Project, Area, Tag } from '../../types';

/**
 * Persistable state interface
 * Defines the shape of state that can be persisted
 */
export interface PersistableState {
  tasks: Task[];
  projects: Project[];
  areas: Area[];
  tags: Tag[];
  persistState: (newState: PersistedData, previousState: PersistedData) => void;
  invalidateSearchCache?: () => void;
}

/**
 * Data that gets persisted
 */
export interface PersistedData {
  tasks: Task[];
  projects: Project[];
  areas: Area[];
  tags: Tag[];
}

/**
 * Type-safe wrapper for state updates with persistence
 *
 * This helper eliminates the need for 'any' type casts by providing
 * a strongly-typed interface for state updates with automatic persistence.
 *
 * @example
 * ```typescript
 * addTask: (task) => {
 *   withPersistence(set, (state) => ({
 *     tasks: [...state.tasks, newTask]
 *   }));
 * }
 * ```
 */
export function withPersistence<T extends Partial<PersistableState>>(
  set: (fn: (state: PersistableState) => Partial<PersistableState>) => void,
  updater: (state: PersistableState) => T,
  options?: {
    invalidateSearchCache?: boolean;
  }
): void {
  set((state: PersistableState) => {
    // Capture the previous state
    const previousState: PersistedData = {
      tasks: state.tasks,
      projects: state.projects,
      areas: state.areas,
      tags: state.tags,
    };

    // Apply the update
    const updates = updater(state);

    // Build the new state
    const newState: PersistedData = {
      tasks: updates.tasks ?? state.tasks,
      projects: updates.projects ?? state.projects,
      areas: updates.areas ?? state.areas,
      tags: updates.tags ?? state.tags,
    };

    // Persist the changes
    state.persistState(newState, previousState);

    // Invalidate search cache if needed
    if (options?.invalidateSearchCache && state.invalidateSearchCache) {
      state.invalidateSearchCache();
    }

    return updates;
  });
}

/**
 * Extract current persisted data from state
 *
 * Useful for reading the current state before making changes.
 *
 * @param state - The current state
 * @returns The current persisted data
 */
export function getCurrentPersistedData(state: PersistableState): PersistedData {
  return {
    tasks: state.tasks,
    projects: state.projects,
    areas: state.areas,
    tags: state.tags,
  };
}

/**
 * Create a state updater that only modifies tasks
 *
 * @param tasks - The new tasks array
 * @returns Partial state update
 */
export function updateTasks(tasks: Task[]): Partial<PersistableState> {
  return { tasks };
}

/**
 * Create a state updater that only modifies projects
 *
 * @param projects - The new projects array
 * @returns Partial state update
 */
export function updateProjects(projects: Project[]): Partial<PersistableState> {
  return { projects };
}

/**
 * Create a state updater that only modifies areas
 *
 * @param areas - The new areas array
 * @returns Partial state update
 */
export function updateAreas(areas: Area[]): Partial<PersistableState> {
  return { areas };
}

/**
 * Create a state updater that only modifies tags
 *
 * @param tags - The new tags array
 * @returns Partial state update
 */
export function updateTags(tags: Tag[]): Partial<PersistableState> {
  return { tags };
}

/**
 * Higher-order function that wraps a state modifier with persistence
 *
 * This is useful for creating reusable state modifiers that automatically
 * persist their changes.
 *
 * @example
 * ```typescript
 * const addTaskWithPersistence = createPersistedModifier((state, task: Task) => ({
 *   tasks: [...state.tasks, task]
 * }));
 *
 * addTask: (task) => {
 *   addTaskWithPersistence(set, task);
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Generic array parameter type in utility function
export function createPersistedModifier<TArgs extends any[]>(
  modifier: (state: PersistableState, ...args: TArgs) => Partial<PersistableState>
) {
  return (set: (fn: (state: PersistableState) => Partial<PersistableState>) => void, ...args: TArgs): void => {
    withPersistence(set, (state) => modifier(state, ...args), {
      invalidateSearchCache: true,
    });
  };
}
