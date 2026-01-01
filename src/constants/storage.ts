/**
 * Storage Constants
 *
 * Centralized storage keys and versioning for Minzen.
 * Used by both Tauri Store and localStorage fallback.
 */

/**
 * Storage keys for persisting application data
 */
export const STORAGE_KEYS = {
  TASKS: 'minzen-tasks',
  PROJECTS: 'minzen-projects',
  AREAS: 'minzen-areas',
  TAGS: 'minzen-tags',
  SETTINGS: 'minzen-settings',
  VERSION: 'minzen-version',
} as const;

/**
 * Current data version for migration detection
 * Increment this when making breaking changes to data structure
 */
export const CURRENT_VERSION = '1.1.0';

/**
 * Tauri store filename
 */
export const TAURI_STORE_FILENAME = 'store.json';
