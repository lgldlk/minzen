import { StateCreator } from 'zustand';
import { Task, Project, Area, Tag, Language, Theme, ThemeCustomization } from '../../types';
import toast from 'react-hot-toast';
import { PersistenceQueue } from '../../utils/persistence';
import { STORAGE_KEYS, CURRENT_VERSION } from '../../constants';
import { getTauriStore, isTauri } from '../../tauri';
import i18n from '../../i18n';

// Settings type for persistence
interface SettingsData {
  language: Language;
  theme: Theme;
  themeCustomization: ThemeCustomization;
  hasCompletedOnboarding: boolean;
}

// localStorage fallback functions
const saveToLocalStorage = (state: Pick<PersistenceState, 'tasks' | 'projects' | 'areas' | 'tags'>) => {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(state.projects));
    localStorage.setItem(STORAGE_KEYS.AREAS, JSON.stringify(state.areas));
    localStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(state.tags));
    localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_VERSION);
    return true;
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
    return false;
  }
};

const loadFromLocalStorage = (): { tasks: Task[]; projects: Project[]; areas: Area[]; tags: Tag[] } => {
  try {
    const tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    const projects = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]');
    const areas = JSON.parse(localStorage.getItem(STORAGE_KEYS.AREAS) || '[]');
    const tags = JSON.parse(localStorage.getItem(STORAGE_KEYS.TAGS) || '[]');
    return { tasks, projects, areas, tags };
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return { tasks: [], projects: [], areas: [], tags: [] };
  }
};

const loadSettingsFromLocalStorage = (): Partial<SettingsData> => {
  try {
    const settingsStr = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (settingsStr) {
      return JSON.parse(settingsStr);
    }
    return {};
  } catch (error) {
    console.error('Failed to load settings from localStorage:', error);
    return {};
  }
};

// Core save function used by persistence queue
const saveToStorage = async (state: Pick<PersistenceState, 'tasks' | 'projects' | 'areas' | 'tags'>): Promise<void> => {
  const store = await getTauriStore();

  if (store && isTauri()) {
    await store.set('tasks', state.tasks);
    await store.set('projects', state.projects);
    await store.set('areas', state.areas);
    await store.set('tags', state.tags);
    await store.set('version', CURRENT_VERSION);
    await store.save();
  } else {
    const success = saveToLocalStorage(state);
    if (!success) {
      throw new Error('localStorage save failed');
    }
  }
};

// Global persistence queue instance
let persistenceQueue: PersistenceQueue<Pick<PersistenceState, 'tasks' | 'projects' | 'areas' | 'tags'>> | null = null;
let queueStateCallback: ((partial: Partial<PersistenceSlice>) => void) | null = null;

const getPersistenceQueue = (set: (partial: Partial<PersistenceSlice>) => void) => {
  if (!persistenceQueue) {
    persistenceQueue = new PersistenceQueue(saveToStorage, {
      debounceMs: 300,
      maxRetries: 3,
      retryDelayMs: 1000,
      onSuccess: () => {
        set({
          isSaving: false,
          lastSaved: new Date().toISOString(),
          saveError: null,
        });
      },
      onError: (error, attempts) => {
        console.error(`Save failed after ${attempts} attempts:`, error);
        set({
          isSaving: false,
          saveError: error.message,
        });
        toast.error(i18n.t('notifications.saveError'));
      },
    });

    queueStateCallback = set;
    persistenceQueue.subscribe(() => {
      if (queueStateCallback) {
        queueStateCallback({
          isSaving: persistenceQueue?.isSaving || false,
        });
      }
    });
  }
  return persistenceQueue;
};

/**
 * Persistence Slice State
 */
interface PersistenceState {
  tasks: Task[];
  projects: Project[];
  areas: Area[];
  tags: Tag[];
}

export interface PersistenceSlice {
  isHydrated: boolean;
  isSaving: boolean;
  lastSaved: string | null;
  saveError: string | null;

  // Hydration
  hydrate: () => Promise<void>;

  // Persistence
  persistState: (
    state: Pick<PersistenceState, 'tasks' | 'projects' | 'areas' | 'tags'>,
    previousState?: Pick<PersistenceState, 'tasks' | 'projects' | 'areas' | 'tags'>
  ) => void;
}

/**
 * Create Persistence Slice
 *
 * Handles data loading and saving with queue-based persistence.
 * Supports both Tauri Store and localStorage fallback.
 */
export const createPersistenceSlice: StateCreator<PersistenceSlice, [], [], PersistenceSlice> = (set) => ({
  isHydrated: false,
  isSaving: false,
  lastSaved: null,
  saveError: null,

  hydrate: async () => {
    try {
      let tasks: Task[] = [];
      let projects: Project[] = [];
      let areas: Area[] = [];
      let tags: Tag[] = [];
      let settings: Partial<SettingsData> = {};

      // Try Tauri Store first
      const store = await getTauriStore();
      if (store && isTauri()) {
        tasks = (await store.get<Task[]>('tasks')) || [];
        projects = (await store.get<Project[]>('projects')) || [];
        areas = (await store.get<Area[]>('areas')) || [];
        tags = (await store.get<Tag[]>('tags')) || [];
        settings = (await store.get<SettingsData>('settings')) || {};
      } else {
        // Fallback to localStorage
        const localData = loadFromLocalStorage();
        tasks = localData.tasks;
        projects = localData.projects;
        areas = localData.areas;
        tags = localData.tags;
        settings = loadSettingsFromLocalStorage();
      }

      set({
        tasks,
        projects,
        areas,
        tags,
        ...settings,
        isHydrated: true,
      } as Partial<PersistenceSlice>);
    } catch (error) {
      console.error('Failed to hydrate state:', error);

      // Try localStorage as last resort
      const localData = loadFromLocalStorage();
      const settings = loadSettingsFromLocalStorage();

      set({
        tasks: localData.tasks,
        projects: localData.projects,
        areas: localData.areas,
        tags: localData.tags,
        ...settings,
        isHydrated: true,
      } as Partial<PersistenceSlice>);
    }
  },

  persistState: (state, previousState) => {
    const queue = getPersistenceQueue(set);

    const rollback = previousState
      ? () => {
          set({
            tasks: previousState.tasks,
            projects: previousState.projects,
            areas: previousState.areas,
            tags: previousState.tags,
          } as Partial<PersistenceSlice>);
          toast.error(i18n.t('notifications.operationRolledBack'));
        }
      : undefined;

    queue.enqueue(state, rollback).catch((error) => {
      console.error('Failed to enqueue save:', error);
    });
  },
});
