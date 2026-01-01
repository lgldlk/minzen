/**
 * Application Constants
 *
 * Core application configuration and metadata.
 */

/**
 * Application name
 */
export const APP_NAME = 'Minzen';

/**
 * Application tagline
 */
export const APP_TAGLINE = 'Where minimal design meets zen productivity';

/**
 * Default window configuration
 */
export const DEFAULT_WINDOW_CONFIG = {
  minWidth: 800,
  minHeight: 600,
  defaultWidth: 1200,
  defaultHeight: 800,
} as const;

/**
 * Debounce delay for auto-save operations (ms)
 */
export const AUTO_SAVE_DEBOUNCE_MS = 500;

/**
 * Persistence queue batch size
 */
export const PERSISTENCE_BATCH_SIZE = 10;
