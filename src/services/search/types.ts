/**
 * Search Service Types
 *
 * Type definitions for search and filtering functionality.
 */

import { Task, TaskStatus } from '../../types';

/**
 * Search Filters
 *
 * Advanced filtering options for tasks.
 */
export interface SearchFilters {
  // Text search
  query?: string;

  // Status filters
  statuses?: TaskStatus[];
  completed?: boolean;

  // Date filters
  dateRange?: {
    start: Date;
    end: Date;
  };
  dueBefore?: Date;
  dueAfter?: Date;

  // Relationship filters
  projectIds?: string[];
  areaIds?: string[];
  tagIds?: string[];

  // Other filters
  hasNotes?: boolean;
  hasReminder?: boolean;
  hasDueDate?: boolean;
  hasChecklist?: boolean;
}

/**
 * Saved Filter
 *
 * User-saved filter preset for quick access.
 */
export interface SavedFilter {
  id: string;
  name: string;
  filters: SearchFilters;
  createdAt: string;
}

/**
 * Search Result
 *
 * Contains matched tasks and metadata about the search.
 */
export interface SearchResult {
  tasks: Task[];
  totalCount: number;
  filteredCount: number;
  executionTime: number; // in milliseconds
}
