import { StateCreator } from 'zustand';
import { Tag, Task } from '../../types';
import { nanoid } from 'nanoid';
import toast from 'react-hot-toast';
import i18n from '../../i18n';
import { PersistableState } from '../utils/persistenceHelper';

/**
 * Tag Slice State
 */
export interface TagSlice {
  tags: Tag[];

  // Tag CRUD operations
  addTag: (tag: Omit<Tag, 'id'>) => void;
  updateTag: (tagId: string, updates: Partial<Tag>) => void;
  deleteTag: (tagId: string) => void;
}

/**
 * Create Tag Slice
 *
 * Handles all tag-related operations.
 * When deleting a tag, also removes it from all tasks.
 */
export const createTagSlice: StateCreator<TagSlice & PersistableState, [], [], TagSlice> = (set) => ({
  tags: [],

  addTag: (tag) => {
    const newTag: Tag = {
      ...tag,
      id: nanoid(),
    };

    set((state: TagSlice & PersistableState) => {
      const previousState = { tasks: state.tasks, projects: state.projects, areas: state.areas, tags: state.tags };
      const newTags = [...state.tags, newTag];
      const newState = { tasks: state.tasks, projects: state.projects, areas: state.areas, tags: newTags };
      state.persistState(newState, previousState);
      return { tags: newTags };
    });

    toast.success(i18n.t('notifications.tagCreated'));
  },

  updateTag: (tagId, updates) => {
    set((state: TagSlice & PersistableState) => {
      const previousState = { tasks: state.tasks, projects: state.projects, areas: state.areas, tags: state.tags };
      const newTags = state.tags.map((tag: Tag) => (tag.id === tagId ? { ...tag, ...updates } : tag));
      const newState = { tasks: state.tasks, projects: state.projects, areas: state.areas, tags: newTags };
      state.persistState(newState, previousState);
      return { tags: newTags };
    });
  },

  deleteTag: (tagId) => {
    set((state: TagSlice & PersistableState) => {
      const previousState = { tasks: state.tasks, projects: state.projects, areas: state.areas, tags: state.tags };
      const newTags = state.tags.filter((tag: Tag) => tag.id !== tagId);
      const newTasks = state.tasks.map((task: Task) => ({
        ...task,
        tags: task.tags?.filter((tag: Tag) => tag.id !== tagId),
      }));
      const newState = { tasks: newTasks, projects: state.projects, areas: state.areas, tags: newTags };
      state.persistState(newState, previousState);
      return { tags: newTags, tasks: newTasks };
    });

    toast.success(i18n.t('notifications.tagDeleted'));
  },
});
