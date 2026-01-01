import { StateCreator } from 'zustand';
import { Area } from '../../types';
import { nanoid } from 'nanoid';
import toast from 'react-hot-toast';
import i18n from '../../i18n';
import { PersistableState } from '../utils/persistenceHelper';

/**
 * Area Slice State
 */
export interface AreaSlice {
  areas: Area[];

  // Area CRUD operations
  addArea: (area: Omit<Area, 'id' | 'createdAt' | 'position'>) => string;
  updateArea: (areaId: string, updates: Partial<Area>) => void;
  deleteArea: (areaId: string) => void;
}

/**
 * Create Area Slice
 *
 * Handles all area-related operations.
 * When deleting an area, also removes all associated projects and tasks.
 */
export const createAreaSlice: StateCreator<AreaSlice & PersistableState, [], [], AreaSlice> = (set, get) => ({
  areas: [],

  addArea: (area) => {
    const newArea: Area = {
      ...area,
      id: nanoid(),
      createdAt: new Date().toISOString(),
      position: get().areas.length,
    };

    set((state: AreaSlice & PersistableState) => {
      const previousState = { tasks: state.tasks, projects: state.projects, areas: state.areas, tags: state.tags };
      const newAreas = [...state.areas, newArea];
      const newState = { tasks: state.tasks, projects: state.projects, areas: newAreas, tags: state.tags };
      state.persistState(newState, previousState);
      return { areas: newAreas };
    });

    toast.success(i18n.t('notifications.areaCreated'));
    return newArea.id;
  },

  updateArea: (areaId, updates) => {
    set((state: AreaSlice & PersistableState) => {
      const previousState = { tasks: state.tasks, projects: state.projects, areas: state.areas, tags: state.tags };
      const newAreas = state.areas.map((area: Area) => (area.id === areaId ? { ...area, ...updates } : area));
      const newState = { tasks: state.tasks, projects: state.projects, areas: newAreas, tags: state.tags };
      state.persistState(newState, previousState);
      return { areas: newAreas };
    });
  },

  deleteArea: (areaId) => {
    set((state: AreaSlice & PersistableState) => {
      const previousState = { tasks: state.tasks, projects: state.projects, areas: state.areas, tags: state.tags };
      const newAreas = state.areas.filter((area: Area) => area.id !== areaId);
      const newProjects = state.projects.filter((project) => project.areaId !== areaId);
      const newTasks = state.tasks.filter((task) => task.areaId !== areaId);
      const newState = { tasks: newTasks, projects: newProjects, areas: newAreas, tags: state.tags };
      state.persistState(newState, previousState);
      return { areas: newAreas, projects: newProjects, tasks: newTasks };
    });

    toast.success(i18n.t('notifications.areaDeleted'));
  },
});
