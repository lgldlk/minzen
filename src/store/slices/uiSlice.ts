import { StateCreator } from 'zustand';
import { Task, TaskStatus, Project, Area, Tag } from '../../types';
import toast from 'react-hot-toast';
import { SearchFilters } from '../../services';
import { PersistableState } from '../utils/persistenceHelper';

/**
 * Cache entry for search results
 */
interface CacheEntry {
  results: Task[];
  timestamp: number;
}

/**
 * Extended state type for accessing other slices
 * This allows the UI slice to read from other slices without circular dependencies
 */
interface ExtendedUIState extends PersistableState {
  tasks: Task[];
  projects: Project[];
  areas: Area[];
  tags: Tag[];
  searchQuery: string;
  searchFilters: SearchFilters;
  searchCache: Map<string, CacheEntry>;
  selectedTaskIds: Set<string>;
  invalidateSearchCache: () => void;
}

/**
 * UI Slice State
 *
 * Manages UI-related state including search, selection, and batch operations.
 */
export interface UISlice {
  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  getFilteredTasks: () => Task[];

  // Advanced filters
  searchFilters: SearchFilters;
  setSearchFilters: (filters: SearchFilters) => void;
  clearSearchFilters: () => void;
  getAdvancedFilteredTasks: () => Task[];

  // Search cache
  searchCache: Map<string, CacheEntry>;
  invalidateSearchCache: () => void;

  // Selection for batch operations
  selectedTaskIds: Set<string>;
  toggleTaskSelection: (taskId: string) => void;
  selectAllTasks: (taskIds: string[]) => void;
  clearSelection: () => void;

  // Batch operations
  batchDeleteTasks: () => void;
  batchCompleteTasks: () => void;
  batchMoveTasks: (status: TaskStatus) => void;
}

/**
 * Create UI Slice
 *
 * Handles UI state and batch operations on selected tasks.
 * Depends on task slice for task operations.
 */
// Cache TTL: 5 minutes
const CACHE_TTL = 5 * 60 * 1000;
// Maximum cache entries
const MAX_CACHE_SIZE = 50;

/**
 * Generate a deterministic cache key from search filters without JSON serialization
 * This is much faster than JSON.stringify for cache lookups
 */
const generateCacheKey = (filters: SearchFilters): string => {
  const parts: string[] = [
    filters.query || '',
    (filters.statuses || []).join(','),
    filters.completed !== undefined ? String(filters.completed) : '',
    filters.projectIds?.join(',') || '',
    filters.areaIds?.join(',') || '',
    filters.tagIds?.join(',') || '',
    filters.hasNotes !== undefined ? String(filters.hasNotes) : '',
    filters.hasReminder !== undefined ? String(filters.hasReminder) : '',
    filters.hasDueDate !== undefined ? String(filters.hasDueDate) : '',
    filters.hasChecklist !== undefined ? String(filters.hasChecklist) : '',
    filters.dueBefore?.toISOString() || '',
    filters.dueAfter?.toISOString() || '',
    filters.dateRange ? `${filters.dateRange.start.toISOString()}|${filters.dateRange.end.toISOString()}` : '',
  ];
  return parts.join('|');
};

export const createUISlice: StateCreator<UISlice & PersistableState, [], [], UISlice> = (set, get) => ({
  // Search
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  getFilteredTasks: () => {
    const state = get() as ExtendedUIState;
    const { tasks, searchQuery } = state;
    if (!searchQuery.trim()) return tasks;

    const query = searchQuery.toLowerCase();
    return tasks.filter(
      (task: Task) =>
        task.title.toLowerCase().includes(query) ||
        task.notes?.toLowerCase().includes(query) ||
        task.tags?.some((tag) => tag.name.toLowerCase().includes(query))
    );
  },

  // Advanced filters
  searchFilters: {},

  setSearchFilters: (filters) => set({ searchFilters: filters }),

  clearSearchFilters: () => set({ searchFilters: {} }),

  getAdvancedFilteredTasks: () => {
    const state = get() as ExtendedUIState;
    const { tasks, searchFilters, searchCache } = state;

    // Generate cache key from filters (fast, without JSON serialization)
    const cacheKey = generateCacheKey(searchFilters);

    // Check cache first
    const cached = searchCache.get(cacheKey);
    const now = Date.now();

    if (cached && now - cached.timestamp < CACHE_TTL) {
      return cached.results;
    }

    let results = [...tasks];

    // Text search
    if (searchFilters.query && searchFilters.query.trim()) {
      const query = searchFilters.query.toLowerCase();
      results = results.filter((task: Task) => {
        const titleMatch = task.title.toLowerCase().includes(query);
        const notesMatch = task.notes?.toLowerCase().includes(query) ?? false;
        const tagMatch = task.tags?.some((tag) => tag.name.toLowerCase().includes(query)) ?? false;
        return titleMatch || notesMatch || tagMatch;
      });
    }

    // Status filters
    if (searchFilters.statuses && searchFilters.statuses.length > 0) {
      results = results.filter((task: Task) => searchFilters.statuses!.includes(task.status));
    }

    // Completed filter
    if (searchFilters.completed !== undefined) {
      results = results.filter((task: Task) => task.completed === searchFilters.completed);
    }

    // Date range filter
    if (searchFilters.dateRange) {
      results = results.filter((task: Task) => {
        if (!task.dueDate) return false;
        const dueDate = new Date(task.dueDate);
        return dueDate >= searchFilters.dateRange!.start && dueDate <= searchFilters.dateRange!.end;
      });
    }

    // Due before filter
    if (searchFilters.dueBefore) {
      results = results.filter((task: Task) => {
        if (!task.dueDate) return false;
        return new Date(task.dueDate) <= searchFilters.dueBefore!;
      });
    }

    // Due after filter
    if (searchFilters.dueAfter) {
      results = results.filter((task: Task) => {
        if (!task.dueDate) return false;
        return new Date(task.dueDate) >= searchFilters.dueAfter!;
      });
    }

    // Project filters
    if (searchFilters.projectIds && searchFilters.projectIds.length > 0) {
      results = results.filter((task: Task) => task.projectId && searchFilters.projectIds!.includes(task.projectId));
    }

    // Area filters
    if (searchFilters.areaIds && searchFilters.areaIds.length > 0) {
      results = results.filter((task: Task) => task.areaId && searchFilters.areaIds!.includes(task.areaId));
    }

    // Tag filters
    if (searchFilters.tagIds && searchFilters.tagIds.length > 0) {
      results = results.filter((task: Task) => {
        if (!task.tags || task.tags.length === 0) return false;
        return searchFilters.tagIds!.some((tagId: string) => task.tags!.some((tag) => tag.id === tagId));
      });
    }

    // Has notes filter
    if (searchFilters.hasNotes !== undefined) {
      results = results.filter((task: Task) => {
        const hasNotes = task.notes !== undefined && task.notes.trim().length > 0;
        return hasNotes === searchFilters.hasNotes;
      });
    }

    // Has reminder filter
    if (searchFilters.hasReminder !== undefined) {
      results = results.filter((task: Task) => {
        const hasReminder = task.reminderTime !== undefined;
        return hasReminder === searchFilters.hasReminder;
      });
    }

    // Has due date filter
    if (searchFilters.hasDueDate !== undefined) {
      results = results.filter((task: Task) => {
        const hasDueDate = task.dueDate !== undefined;
        return hasDueDate === searchFilters.hasDueDate;
      });
    }

    // Has checklist filter
    if (searchFilters.hasChecklist !== undefined) {
      results = results.filter((task: Task) => {
        const hasChecklist = task.checklistItems && task.checklistItems.length > 0;
        return hasChecklist === searchFilters.hasChecklist;
      });
    }

    // Update cache with new results
    const newCache = new Map(state.searchCache);

    // Enforce cache size limit (LRU - remove oldest entries)
    if (newCache.size >= MAX_CACHE_SIZE) {
      const firstKey = newCache.keys().next().value;
      if (firstKey) {
        newCache.delete(firstKey);
      }
    }

    newCache.set(cacheKey, {
      results,
      timestamp: Date.now(),
    });

    set({ searchCache: newCache });

    return results;
  },

  // Search cache
  searchCache: new Map<string, CacheEntry>(),

  invalidateSearchCache: () => {
    set({ searchCache: new Map<string, CacheEntry>() });
  },

  // Selection
  selectedTaskIds: new Set<string>(),

  toggleTaskSelection: (taskId) => {
    set((state) => {
      const newSet = new Set(state.selectedTaskIds);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return { selectedTaskIds: newSet };
    });
  },

  selectAllTasks: (taskIds) => {
    set({ selectedTaskIds: new Set(taskIds) });
  },

  clearSelection: () => {
    set({ selectedTaskIds: new Set() });
  },

  // Batch operations
  batchDeleteTasks: () => {
    const state = get() as ExtendedUIState;
    const { selectedTaskIds, tasks, projects, areas, tags } = state;

    if (selectedTaskIds.size === 0) return;

    const previousState = { tasks, projects, areas, tags };
    const newTasks = tasks.filter((task: Task) => !selectedTaskIds.has(task.id));
    const newState = { tasks: newTasks, projects, areas, tags };

    set({ tasks: newTasks, selectedTaskIds: new Set() });
    state.persistState(newState, previousState);
    state.invalidateSearchCache();
    toast.success(`已删除 ${selectedTaskIds.size} 个任务`);
  },

  batchCompleteTasks: () => {
    const state = get() as ExtendedUIState;
    const { selectedTaskIds, tasks, projects, areas, tags } = state;

    if (selectedTaskIds.size === 0) return;

    const previousState = { tasks, projects, areas, tags };
    const now = new Date().toISOString();
    const newTasks = tasks.map((task: Task) =>
      selectedTaskIds.has(task.id) ? { ...task, completed: true, completedAt: now } : task
    );
    const newState = { tasks: newTasks, projects, areas, tags };

    set({ tasks: newTasks, selectedTaskIds: new Set() });
    state.persistState(newState, previousState);
    state.invalidateSearchCache();
    toast.success(`已完成 ${selectedTaskIds.size} 个任务`);
  },

  batchMoveTasks: (status) => {
    const state = get() as ExtendedUIState;
    const { selectedTaskIds, tasks, projects, areas, tags } = state;

    if (selectedTaskIds.size === 0) return;

    const previousState = { tasks, projects, areas, tags };
    const newTasks = tasks.map((task: Task) => (selectedTaskIds.has(task.id) ? { ...task, status } : task));
    const newState = { tasks: newTasks, projects, areas, tags };

    set({ tasks: newTasks, selectedTaskIds: new Set() });
    state.persistState(newState, previousState);
    state.invalidateSearchCache();
    toast.success(`已移动 ${selectedTaskIds.size} 个任务`);
  },
});
