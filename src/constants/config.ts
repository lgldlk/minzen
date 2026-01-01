/**
 * Application Configuration Constants
 *
 * Centralized constants for application-wide configuration values.
 * This prevents magic numbers scattered throughout the codebase and
 * makes it easier to adjust application behavior from a single location.
 */

/**
 * Persistence Configuration
 *
 * Controls how data is persisted and synced to storage.
 */
export const PERSISTENCE = {
  /**
   * Debounce delay for persistence operations (ms)
   * Prevents excessive writes to storage when state changes rapidly
   */
  DEBOUNCE_MS: 300,

  /**
   * Maximum number of undo/redo history states to keep
   * Higher values use more memory but allow more undo steps
   */
  HISTORY_LIMIT: 50,

  /**
   * Maximum number of retry attempts for failed save operations
   */
  MAX_RETRY_ATTEMPTS: 3,

  /**
   * Base delay between retry attempts (ms)
   * Actual delay uses exponential backoff: delay * (2 ^ attempt)
   */
  RETRY_DELAY_MS: 1000,
} as const;

/**
 * File Upload Limits
 *
 * Constraints for importing and uploading files.
 */
export const FILE_UPLOAD = {
  /**
   * Maximum file size in bytes (10MB)
   */
  MAX_SIZE_BYTES: 10 * 1024 * 1024,

  /**
   * Maximum file size in megabytes (for display purposes)
   */
  MAX_SIZE_MB: 10,
} as const;

/**
 * Drag and Drop Configuration
 *
 * Settings for drag-and-drop interactions using @dnd-kit.
 */
export const DRAG_DROP = {
  /**
   * Minimum distance in pixels before drag activation
   * Prevents accidental drags when clicking
   */
  ACTIVATION_DISTANCE_PX: 8,

  /**
   * Auto-scroll speed when dragging near edges
   */
  SCROLL_SPEED: 10,
} as const;

/**
 * UI Animation Settings
 *
 * Timing and duration settings for UI animations and transitions.
 */
export const ANIMATION = {
  /**
   * Debounce delay for animations (ms)
   */
  DEBOUNCE_MS: 300,

  /**
   * Default toast notification duration (ms)
   */
  TOAST_DURATION_MS: 3000,

  /**
   * Modal transition duration (ms)
   */
  MODAL_TRANSITION_MS: 200,

  /**
   * Fade animation duration (ms)
   */
  FADE_DURATION_MS: 300,

  /**
   * Stagger delay between list items (ms)
   */
  STAGGER_DELAY_MS: 100,
} as const;

/**
 * Validation Rules
 *
 * Constraints for user input validation.
 */
export const VALIDATION = {
  /**
   * Maximum length for task titles
   */
  MAX_TITLE_LENGTH: 500,

  /**
   * Maximum length for task notes/descriptions
   */
  MAX_NOTES_LENGTH: 5000,

  /**
   * Minimum password length (if authentication is added)
   */
  MIN_PASSWORD_LENGTH: 8,

  /**
   * Maximum number of tags per task
   */
  MAX_TAGS_PER_TASK: 10,

  /**
   * Maximum length for tag names
   */
  MAX_TAG_LENGTH: 30,

  /**
   * Maximum length for project/area names
   */
  MAX_NAME_LENGTH: 100,
} as const;

/**
 * Keyboard Shortcuts
 *
 * Key codes and modifiers for keyboard shortcuts.
 */
export const KEYBOARD = {
  /**
   * Quick entry modal shortcut
   */
  QUICK_ENTRY: 'q',

  /**
   * Search modal shortcut
   */
  SEARCH: '/',

  /**
   * Settings modal shortcut
   */
  SETTINGS: ',',

  /**
   * Undo action
   */
  UNDO: 'z',

  /**
   * Redo action
   */
  REDO: 'y',

  /**
   * Modifier key (Cmd on Mac, Ctrl on Windows/Linux)
   */
  MODIFIER: navigator.platform.toLowerCase().includes('mac') ? 'meta' : 'ctrl',
} as const;

/**
 * View Configuration
 *
 * Settings for different view types.
 */
export const VIEWS = {
  /**
   * Number of tasks to load per page (virtual scrolling)
   */
  TASKS_PER_PAGE: 50,

  /**
   * Height of each task item for virtual scrolling (px)
   */
  TASK_ITEM_HEIGHT: 72,

  /**
   * Number of upcoming days to show in upcoming view
   */
  UPCOMING_DAYS: 30,
} as const;

/**
 * Storage Keys
 *
 * Keys used for localStorage and Tauri storage.
 * Note: Some keys are already defined in src/constants/storage.ts
 * This provides a centralized reference.
 */
export const STORAGE_KEYS = {
  THEME: 'theme',
  LANGUAGE: 'language',
  SIDEBAR_WIDTH: 'sidebarWidth',
  LAST_SYNC: 'lastSync',
} as const;

/**
 * Date and Time Formats
 *
 * Standard date/time format strings used throughout the app.
 */
export const DATE_FORMATS = {
  /**
   * Short date format (e.g., "Jan 5")
   */
  SHORT: 'MMM d',

  /**
   * Long date format (e.g., "Monday, January 5")
   */
  LONG: 'EEEE, MMMM d',

  /**
   * ISO date format (e.g., "2025-01-05")
   */
  ISO: 'yyyy-MM-dd',

  /**
   * Time format (e.g., "3:30 PM")
   */
  TIME: 'h:mm a',

  /**
   * Full date and time (e.g., "Jan 5, 2025 3:30 PM")
   */
  FULL: 'MMM d, yyyy h:mm a',
} as const;
