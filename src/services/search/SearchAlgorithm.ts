/**
 * Search Algorithm
 *
 * Core search indexing and matching algorithms.
 * Provides efficient text search capabilities.
 */

import { Task, TaskStatus } from '../../types';

/**
 * Build search index for faster searches
 */
export function buildSearchIndex(tasks: Task[]): Map<string, Set<string>> {
  const index = new Map<string, Set<string>>();

  tasks.forEach((task) => {
    // Index by words in title
    const words = task.title.toLowerCase().split(/\s+/);
    words.forEach((word) => {
      if (!index.has(word)) {
        index.set(word, new Set());
      }
      index.get(word)!.add(task.id);
    });

    // Index by notes
    if (task.notes) {
      const noteWords = task.notes.toLowerCase().split(/\s+/);
      noteWords.forEach((word) => {
        if (!index.has(word)) {
          index.set(word, new Set());
        }
        index.get(word)!.add(task.id);
      });
    }

    // Index by tags
    task.tags?.forEach((tag) => {
      const tagName = tag.name.toLowerCase();
      if (!index.has(tagName)) {
        index.set(tagName, new Set());
      }
      index.get(tagName)!.add(task.id);
    });
  });

  return index;
}

/**
 * Get filter suggestions based on current tasks
 */
export function getFilterSuggestions(tasks: Task[]): {
  statuses: TaskStatus[];
  projectIds: string[];
  areaIds: string[];
  tagIds: string[];
} {
  const statuses = new Set<TaskStatus>();
  const projectIds = new Set<string>();
  const areaIds = new Set<string>();
  const tagIds = new Set<string>();

  tasks.forEach((task) => {
    statuses.add(task.status);
    if (task.projectId) projectIds.add(task.projectId);
    if (task.areaId) areaIds.add(task.areaId);
    task.tags?.forEach((tag) => tagIds.add(tag.id));
  });

  return {
    statuses: Array.from(statuses),
    projectIds: Array.from(projectIds),
    areaIds: Array.from(areaIds),
    tagIds: Array.from(tagIds),
  };
}

/**
 * Calculate relevance score for a task based on query
 * (Future enhancement for weighted search results)
 */
export function calculateRelevanceScore(task: Task, query: string): number {
  const lowerQuery = query.toLowerCase();
  let score = 0;

  // Title match (highest weight)
  if (task.title.toLowerCase().includes(lowerQuery)) {
    score += 10;
  }

  // Exact title match
  if (task.title.toLowerCase() === lowerQuery) {
    score += 20;
  }

  // Notes match
  if (task.notes?.toLowerCase().includes(lowerQuery)) {
    score += 5;
  }

  // Tag match
  if (task.tags?.some((tag) => tag.name.toLowerCase().includes(lowerQuery))) {
    score += 7;
  }

  return score;
}
