import { StateCreator } from 'zustand';
import { Project, Task } from '../../types';
import { nanoid } from 'nanoid';
import toast from 'react-hot-toast';
import i18n from '../../i18n';
import { PersistableState } from '../utils/persistenceHelper';

/**
 * Project Slice State
 */
export interface ProjectSlice {
  projects: Project[];

  // Project CRUD operations
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'position'>) => string;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  deleteProject: (projectId: string) => void;
}

/**
 * Create Project Slice
 *
 * Handles all project-related operations.
 * When deleting a project, also removes all associated tasks.
 */
export const createProjectSlice: StateCreator<ProjectSlice & PersistableState, [], [], ProjectSlice> = (set, get) => ({
  projects: [],

  addProject: (project) => {
    const newProject: Project = {
      ...project,
      id: nanoid(),
      createdAt: new Date().toISOString(),
      position: get().projects.length,
    };

    set((state: ProjectSlice & PersistableState) => {
      const previousState = { tasks: state.tasks, projects: state.projects, areas: state.areas, tags: state.tags };
      const newProjects = [...state.projects, newProject];
      const newState = { tasks: state.tasks, projects: newProjects, areas: state.areas, tags: state.tags };
      state.persistState(newState, previousState);
      return { projects: newProjects };
    });

    toast.success(i18n.t('notifications.projectCreated'));
    return newProject.id;
  },

  updateProject: (projectId, updates) => {
    set((state: ProjectSlice & PersistableState) => {
      const previousState = { tasks: state.tasks, projects: state.projects, areas: state.areas, tags: state.tags };
      const newProjects = state.projects.map((project: Project) =>
        project.id === projectId ? { ...project, ...updates } : project
      );
      const newState = { tasks: state.tasks, projects: newProjects, areas: state.areas, tags: state.tags };
      state.persistState(newState, previousState);
      return { projects: newProjects };
    });
  },

  deleteProject: (projectId) => {
    set((state: ProjectSlice & PersistableState & { tasks: Task[] }) => {
      const previousState = { tasks: state.tasks, projects: state.projects, areas: state.areas, tags: state.tags };
      const newProjects = state.projects.filter((project: Project) => project.id !== projectId);
      const newTasks = state.tasks.filter((task: Task) => task.projectId !== projectId);
      const newState = { tasks: newTasks, projects: newProjects, areas: state.areas, tags: state.tags };
      state.persistState(newState, previousState);
      return { projects: newProjects, tasks: newTasks };
    });

    toast.success(i18n.t('notifications.projectDeleted'));
  },
});
