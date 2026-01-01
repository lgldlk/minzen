import { create } from 'zustand';
import { ReactElement, ReactNode } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { createTaskSlice } from '../../store/slices/taskSlice';
import { createProjectSlice } from '../../store/slices/projectSlice';
import { createAreaSlice } from '../../store/slices/areaSlice';
import { createTagSlice } from '../../store/slices/tagSlice';
import { createUISlice } from '../../store/slices/uiSlice';
import { createPersistenceSlice } from '../../store/slices/persistenceSlice';
import { createSettingsSlice } from '../../store/slices/settingsSlice';
import type { TaskStore } from '../../store';

/**
 * Create a fresh test store instance without undo/redo middleware
 * This makes tests simpler and faster by avoiding temporal middleware complexity
 */
export function createTestStore(initialState?: Partial<TaskStore>) {
  const store = create<TaskStore>()((...args) => ({
    ...createTaskSlice(...args),
    ...createProjectSlice(...args),
    ...createAreaSlice(...args),
    ...createTagSlice(...args),
    ...createUISlice(...args),
    ...createPersistenceSlice(...args),
    ...createSettingsSlice(...args),
  }));

  // Apply initial state if provided
  if (initialState) {
    store.setState(initialState as TaskStore);
  }

  return store;
}

/**
 * Create a test store with pre-populated data
 * Useful for testing components that rely on store data
 */
export function createPopulatedTestStore(data: {
  tasks?: TaskStore['tasks'];
  projects?: TaskStore['projects'];
  areas?: TaskStore['areas'];
  tags?: TaskStore['tags'];
}) {
  return createTestStore({
    tasks: data.tasks || [],
    projects: data.projects || [],
    areas: data.areas || [],
    tags: data.tags || [],
  });
}

/**
 * Render component with a custom store provider
 * Use this when testing components that consume the task store
 */
export function renderWithStore(
  ui: ReactElement,
  {
    initialState,
    store = createTestStore(initialState),
    ...renderOptions
  }: {
    initialState?: Partial<TaskStore>;
    store?: ReturnType<typeof createTestStore>;
  } & Omit<RenderOptions, 'wrapper'> = {}
) {
  function Wrapper({ children }: { children: ReactNode }) {
    // Note: In real implementation, you'd wrap with your StoreContext.Provider
    // For now, this is a simplified version
    return <>{children}</>;
  }

  return {
    store,
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}

/**
 * Wait for store updates to complete
 * Useful for testing async store operations
 */
export async function waitForStoreUpdate(
  store: ReturnType<typeof createTestStore>,
  predicate: (state: TaskStore) => boolean,
  timeout = 1000
): Promise<void> {
  const startTime = Date.now();

  return new Promise((resolve, reject) => {
    const unsubscribe = store.subscribe((state) => {
      if (predicate(state)) {
        unsubscribe();
        resolve();
      } else if (Date.now() - startTime > timeout) {
        unsubscribe();
        reject(new Error('Timeout waiting for store update'));
      }
    });

    // Check immediately in case condition is already met
    if (predicate(store.getState())) {
      unsubscribe();
      resolve();
    }
  });
}

/**
 * Get a snapshot of specific store slices
 * Useful for assertions in tests
 */
export function getStoreSnapshot(store: ReturnType<typeof createTestStore>, slices: Array<keyof TaskStore>) {
  const state = store.getState();
  return slices.reduce<Partial<TaskStore>>((acc, slice) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Dynamic property access for test helper
    (acc as any)[slice] = state[slice];
    return acc;
  }, {});
}

/**
 * Reset store to initial state
 * Useful in beforeEach/afterEach hooks
 */
export function resetStore(store: ReturnType<typeof createTestStore>) {
  store.setState({
    tasks: [],
    projects: [],
    areas: [],
    tags: [],
  } as Partial<TaskStore>);
}
