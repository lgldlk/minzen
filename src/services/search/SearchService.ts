/**
 * Search Service
 *
 * Coordinates search and filtering operations.
 * Provides the main API for searching tasks.
 */

import { Task } from '../../types';
import { SearchFilters, SavedFilter, SearchResult } from './types';
import { applyFilters } from './FilterService';
import { buildSearchIndex, getFilterSuggestions } from './SearchAlgorithm';

export class SearchService {
  private savedFilters: Map<string, SavedFilter> = new Map();

  /**
   * Search tasks with filters
   */
  search(tasks: Task[], filters: SearchFilters): SearchResult {
    const startTime = performance.now();
    const results = applyFilters(tasks, filters);
    const endTime = performance.now();

    return {
      tasks: results,
      totalCount: tasks.length,
      filteredCount: results.length,
      executionTime: endTime - startTime,
    };
  }

  /**
   * Quick search - just text query
   */
  quickSearch(tasks: Task[], query: string): Task[] {
    if (!query.trim()) {
      return tasks;
    }

    const result = this.search(tasks, { query });
    return result.tasks;
  }

  /**
   * Save a filter preset
   */
  saveFilter(name: string, filters: SearchFilters): SavedFilter {
    const savedFilter: SavedFilter = {
      id: `filter-${Date.now()}`,
      name,
      filters,
      createdAt: new Date().toISOString(),
    };

    this.savedFilters.set(savedFilter.id, savedFilter);
    return savedFilter;
  }

  /**
   * Get a saved filter by ID
   */
  getSavedFilter(id: string): SavedFilter | null {
    return this.savedFilters.get(id) ?? null;
  }

  /**
   * Get all saved filters
   */
  getAllSavedFilters(): SavedFilter[] {
    return Array.from(this.savedFilters.values());
  }

  /**
   * Delete a saved filter
   */
  deleteSavedFilter(id: string): boolean {
    return this.savedFilters.delete(id);
  }

  /**
   * Update a saved filter
   */
  updateSavedFilter(id: string, updates: Partial<Omit<SavedFilter, 'id' | 'createdAt'>>): SavedFilter | null {
    const existing = this.savedFilters.get(id);
    if (!existing) {
      return null;
    }

    const updated: SavedFilter = {
      ...existing,
      ...updates,
    };

    this.savedFilters.set(id, updated);
    return updated;
  }

  /**
   * Build search index for faster searches
   */
  buildIndex(tasks: Task[]): Map<string, Set<string>> {
    return buildSearchIndex(tasks);
  }

  /**
   * Get filter suggestions based on current tasks
   */
  getFilterSuggestions(tasks: Task[]) {
    return getFilterSuggestions(tasks);
  }
}

/**
 * Default export - singleton instance
 */
export const searchService = new SearchService();
