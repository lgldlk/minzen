/**
 * Tauri Notification Plugin
 *
 * Type-safe wrapper for the optional Tauri notification plugin.
 * Handles dynamic loading and provides fallback when unavailable.
 */

// Type-safe interface for optional Tauri notification plugin
export type TauriNotificationPlugin = {
  isPermissionGranted: () => Promise<boolean>;
  requestPermission: () => Promise<'granted' | 'denied' | 'default'>;
  sendNotification: (options: { title: string; body: string; icon?: string }) => Promise<void>;
};

let tauriNotificationPlugin: TauriNotificationPlugin | null = null;
let pluginLoadAttempted = false;

/**
 * Get Tauri notification plugin
 * Lazily loads the plugin on first access
 *
 * @returns The plugin instance or null if unavailable
 */
export async function getTauriNotificationPlugin(): Promise<TauriNotificationPlugin | null> {
  if (tauriNotificationPlugin) {
    return tauriNotificationPlugin;
  }

  if (pluginLoadAttempted) {
    return null;
  }

  pluginLoadAttempted = true;

  if (typeof window === 'undefined' || !window.__TAURI__) {
    return null;
  }

  try {
    // Dynamic import - only evaluated at runtime, not during type checking
    // Using Function constructor to prevent Vite from analyzing the import
    const loadPlugin = new Function('return import("@tauri-apps/plugin-notification")');
    const plugin = await loadPlugin();
    tauriNotificationPlugin = plugin as unknown as TauriNotificationPlugin;
    console.log('Tauri notification plugin loaded successfully');
    return tauriNotificationPlugin;
  } catch (_error) {
    console.log('Tauri notification plugin not available, will use Web Notifications API');
    return null;
  }
}

/**
 * Check if Tauri notification plugin is available
 */
export async function isTauriNotificationAvailable(): Promise<boolean> {
  const plugin = await getTauriNotificationPlugin();
  return plugin !== null;
}

/**
 * Reset plugin state (useful for testing)
 */
export function resetTauriNotificationPlugin(): void {
  tauriNotificationPlugin = null;
  pluginLoadAttempted = false;
}
