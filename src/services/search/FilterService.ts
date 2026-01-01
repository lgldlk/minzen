/**
 * Filter Service
 *
 * Handles task filtering by various criteria.
 * Pure functions for better testability.
 */

import { Task } from '../../types';
import { SearchFilters } from './types';

/**
 * Filter tasks by text query
 */
export function filterByQuery(tasks: Task[], query: string): Task[] {
  if (!query.trim()) {
    return tasks;
  }

  const lowerQuery = query.toLowerCase();
  return tasks.filter((task) => {
    const titleMatch = task.title.toLowerCase().includes(lowerQuery);
    const notesMatch = task.notes?.toLowerCase().includes(lowerQuery) ?? false;
    const tagMatch = task.tags?.some((tag) => tag.name.toLowerCase().includes(lowerQuery)) ?? false;
    return titleMatch || notesMatch || tagMatch;
  });
}

/**
 * Filter tasks by status
 */
export function filterByStatus(tasks: Task[], statuses: string[]): Task[] {
  if (!statuses || statuses.length === 0) {
    return tasks;
  }
  return tasks.filter((task) => statuses.includes(task.status));
}

/**
 * Filter tasks by completion status
 */
export function filterByCompletion(tasks: Task[], completed: boolean): Task[] {
  return tasks.filter((task) => task.completed === completed);
}

/**
 * Filter tasks by date range
 */
export function filterByDateRange(tasks: Task[], start: Date, end: Date): Task[] {
  return tasks.filter((task) => {
    if (!task.dueDate) return false;
    const dueDate = new Date(task.dueDate);
    return dueDate >= start && dueDate <= end;
  });
}

/**
 * Filter tasks due before a specific date
 */
export function filterByDueBefore(tasks: Task[], date: Date): Task[] {
  return tasks.filter((task) => {
    if (!task.dueDate) return false;
    return new Date(task.dueDate) <= date;
  });
}

/**
 * Filter tasks due after a specific date
 */
export function filterByDueAfter(tasks: Task[], date: Date): Task[] {
  return tasks.filter((task) => {
    if (!task.dueDate) return false;
    return new Date(task.dueDate) >= date;
  });
}

/**
 * Filter tasks by project IDs
 */
export function filterByProjects(tasks: Task[], projectIds: string[]): Task[] {
  if (!projectIds || projectIds.length === 0) {
    return tasks;
  }
  return tasks.filter((task) => task.projectId && projectIds.includes(task.projectId));
}

/**
 * Filter tasks by area IDs
 */
export function filterByAreas(tasks: Task[], areaIds: string[]): Task[] {
  if (!areaIds || areaIds.length === 0) {
    return tasks;
  }
  return tasks.filter((task) => task.areaId && areaIds.includes(task.areaId));
}

/**
 * Filter tasks by tag IDs
 */
export function filterByTags(tasks: Task[], tagIds: string[]): Task[] {
  if (!tagIds || tagIds.length === 0) {
    return tasks;
  }
  return tasks.filter((task) => {
    if (!task.tags || task.tags.length === 0) return false;
    return tagIds.some((tagId) => task.tags!.some((tag) => tag.id === tagId));
  });
}

/**
 * Filter tasks by having notes
 */
export function filterByHasNotes(tasks: Task[], hasNotes: boolean): Task[] {
  return tasks.filter((task) => {
    const taskHasNotes = task.notes !== undefined && task.notes.trim().length > 0;
    return taskHasNotes === hasNotes;
  });
}

/**
 * Filter tasks by having reminder
 */
export function filterByHasReminder(tasks: Task[], hasReminder: boolean): Task[] {
  return tasks.filter((task) => {
    const taskHasReminder = task.reminderTime !== undefined;
    return taskHasReminder === hasReminder;
  });
}

/**
 * Filter tasks by having due date
 */
export function filterByHasDueDate(tasks: Task[], hasDueDate: boolean): Task[] {
  return tasks.filter((task) => {
    const taskHasDueDate = task.dueDate !== undefined;
    return taskHasDueDate === hasDueDate;
  });
}

/**
 * Filter tasks by having checklist
 */
export function filterByHasChecklist(tasks: Task[], hasChecklist: boolean): Task[] {
  return tasks.filter((task) => {
    const taskHasChecklist = task.checklistItems && task.checklistItems.length > 0;
    return taskHasChecklist === hasChecklist;
  });
}

/**
 * Apply all filters to tasks
 */
export function applyFilters(tasks: Task[], filters: SearchFilters): Task[] {
  let results = [...tasks];

  // Text search
  if (filters.query) {
    results = filterByQuery(results, filters.query);
  }

  // Status filters
  if (filters.statuses && filters.statuses.length > 0) {
    results = filterByStatus(results, filters.statuses);
  }

  // Completion filter
  if (filters.completed !== undefined) {
    results = filterByCompletion(results, filters.completed);
  }

  // Date range filter
  if (filters.dateRange) {
    results = filterByDateRange(results, filters.dateRange.start, filters.dateRange.end);
  }

  // Due before filter
  if (filters.dueBefore) {
    results = filterByDueBefore(results, filters.dueBefore);
  }

  // Due after filter
  if (filters.dueAfter) {
    results = filterByDueAfter(results, filters.dueAfter);
  }

  // Project filters
  if (filters.projectIds && filters.projectIds.length > 0) {
    results = filterByProjects(results, filters.projectIds);
  }

  // Area filters
  if (filters.areaIds && filters.areaIds.length > 0) {
    results = filterByAreas(results, filters.areaIds);
  }

  // Tag filters
  if (filters.tagIds && filters.tagIds.length > 0) {
    results = filterByTags(results, filters.tagIds);
  }

  // Has notes filter
  if (filters.hasNotes !== undefined) {
    results = filterByHasNotes(results, filters.hasNotes);
  }

  // Has reminder filter
  if (filters.hasReminder !== undefined) {
    results = filterByHasReminder(results, filters.hasReminder);
  }

  // Has due date filter
  if (filters.hasDueDate !== undefined) {
    results = filterByHasDueDate(results, filters.hasDueDate);
  }

  // Has checklist filter
  if (filters.hasChecklist !== undefined) {
    results = filterByHasChecklist(results, filters.hasChecklist);
  }

  return results;
}
