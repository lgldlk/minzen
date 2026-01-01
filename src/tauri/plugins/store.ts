/**
 * Tauri Store Plugin
 *
 * Type-safe wrapper for Tauri's Store plugin.
 * Provides data persistence for the desktop app.
 */

import { load, Store } from '@tauri-apps/plugin-store';
import { TAURI_STORE_FILENAME } from '../../constants';

// Window.__TAURI__ is defined in vite-env.d.ts
let isTauriAvailable = typeof window !== 'undefined' && !!window.__TAURI__;
let storeInstance: Store | null = null;

/**
 * Get or create Tauri Store instance
 *
 * @returns Store instance or null if Tauri is unavailable
 */
export const getTauriStore = async (): Promise<Store | null> => {
  if (!isTauriAvailable) {
    return null;
  }

  if (!storeInstance) {
    try {
      storeInstance = await load(TAURI_STORE_FILENAME);
      console.log('Tauri Store loaded successfully');
    } catch (error) {
      console.error('Failed to load Tauri Store:', error);
      isTauriAvailable = false;
      return null;
    }
  }
  return storeInstance;
};

/**
 * Check if Tauri is available in the current environment
 */
export const isTauri = (): boolean => {
  return isTauriAvailable;
};

/**
 * Reset Tauri store instance (useful for testing)
 */
export const resetTauriStore = (): void => {
  storeInstance = null;
  isTauriAvailable = typeof window !== 'undefined' && !!window.__TAURI__;
};

/**
 * Save data to Tauri Store
 *
 * @param key - Storage key
 * @param value - Value to store
 */
export const saveTauriStore = async <T>(key: string, value: T): Promise<void> => {
  const store = await getTauriStore();
  if (!store) {
    throw new Error('Tauri Store not available');
  }
  await store.set(key, value);
  await store.save();
};

/**
 * Load data from Tauri Store
 *
 * @param key - Storage key
 * @returns Stored value or null if not found
 */
export const loadTauriStore = async <T>(key: string): Promise<T | null> => {
  const store = await getTauriStore();
  if (!store) {
    return null;
  }
  return (await store.get<T>(key)) || null;
};
