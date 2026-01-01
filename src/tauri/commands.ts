/**
 * Tauri Commands
 *
 * Type-safe wrappers for Tauri invoke commands.
 * Centralizes all backend communication.
 */

/**
 * Check if running in Tauri environment
 */
export const isTauriEnvironment = (): boolean => {
  return typeof window !== 'undefined' && !!window.__TAURI__;
};

/**
 * Placeholder for future Tauri commands
 *
 * Add your Tauri backend commands here as the app evolves.
 *
 * Example:
 * ```typescript
 * export const readFile = async (path: string): Promise<string> => {
 *   return invoke('read_file', { path });
 * };
 * ```
 */
