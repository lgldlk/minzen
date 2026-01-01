import { load, Store } from '@tauri-apps/plugin-store';

/**
 * Custom error types for storage operations
 */
export enum StorageErrorType {
  READ_ERROR = 'READ_ERROR',
  WRITE_ERROR = 'WRITE_ERROR',
  DELETE_ERROR = 'DELETE_ERROR',
  CLEAR_ERROR = 'CLEAR_ERROR',
  INITIALIZATION_ERROR = 'INITIALIZATION_ERROR',
}

/**
 * Custom Storage Error class
 */
export class StorageError extends Error {
  constructor(
    public type: StorageErrorType,
    message: string,
    public cause?: unknown,
    public key?: string
  ) {
    super(message);
    this.name = 'StorageError';
  }
}

/**
 * Storage Service Interface
 *
 * Abstract interface for storage backends.
 * Allows switching between Tauri Store, localStorage, or other storage solutions.
 */
export interface IStorageService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
  has(key: string): Promise<boolean>;
}

/**
 * Tauri Storage Service
 *
 * Implementation using Tauri's native storage plugin.
 * Provides encrypted, persistent storage for desktop apps.
 */
export class TauriStorageService implements IStorageService {
  private store: Store | null = null;
  private storePromise: Promise<Store> | null = null;
  private readonly filename: string;

  constructor(filename: string = 'store.json') {
    this.filename = filename;
  }

  /**
   * Get or create the Tauri Store instance
   * Uses a singleton pattern to avoid multiple loads
   */
  private async getStore(): Promise<Store> {
    if (this.store) {
      return this.store;
    }

    if (this.storePromise) {
      return this.storePromise;
    }

    this.storePromise = load(this.filename).then((store) => {
      this.store = store;
      return store;
    });

    return this.storePromise;
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const store = await this.getStore();
      const value = await store.get<T>(key);
      return value ?? null;
    } catch (error) {
      console.error(`Failed to get ${key} from Tauri Store:`, error);
      throw new StorageError(StorageErrorType.READ_ERROR, `Failed to read key "${key}" from storage`, error, key);
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    try {
      const store = await this.getStore();
      await store.set(key, value);
      await store.save();
    } catch (error) {
      console.error(`Failed to set ${key} in Tauri Store:`, error);
      throw new StorageError(StorageErrorType.WRITE_ERROR, `Failed to write key "${key}" to storage`, error, key);
    }
  }

  async remove(key: string): Promise<void> {
    try {
      const store = await this.getStore();
      await store.delete(key);
      await store.save();
    } catch (error) {
      console.error(`Failed to remove ${key} from Tauri Store:`, error);
      throw new StorageError(StorageErrorType.DELETE_ERROR, `Failed to delete key "${key}" from storage`, error, key);
    }
  }

  async clear(): Promise<void> {
    try {
      const store = await this.getStore();
      await store.clear();
      await store.save();
    } catch (error) {
      console.error('Failed to clear Tauri Store:', error);
      throw new StorageError(StorageErrorType.CLEAR_ERROR, 'Failed to clear storage', error);
    }
  }

  async has(key: string): Promise<boolean> {
    try {
      const store = await this.getStore();
      const value = await store.get(key);
      return value !== null && value !== undefined;
    } catch (error) {
      console.error(`Failed to check ${key} in Tauri Store:`, error);
      // For 'has' method, returning false is acceptable on error
      // as it indicates the key is not accessible
      return false;
    }
  }
}

/**
 * LocalStorage Service
 *
 * Implementation using browser's localStorage.
 * Fallback option when Tauri is not available (development, web deployment).
 */
export class LocalStorageService implements IStorageService {
  private readonly prefix: string;

  constructor(prefix: string = 'app-') {
    this.prefix = prefix;
  }

  private getKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const value = localStorage.getItem(this.getKey(key));
      if (value === null) {
        return null;
      }
      return JSON.parse(value) as T;
    } catch (error) {
      console.error(`Failed to get ${key} from localStorage:`, error);
      throw new StorageError(StorageErrorType.READ_ERROR, `Failed to read key "${key}" from localStorage`, error, key);
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    try {
      localStorage.setItem(this.getKey(key), JSON.stringify(value));
    } catch (error) {
      console.error(`Failed to set ${key} in localStorage:`, error);
      throw new StorageError(StorageErrorType.WRITE_ERROR, `Failed to write key "${key}" to localStorage`, error, key);
    }
  }

  async remove(key: string): Promise<void> {
    try {
      localStorage.removeItem(this.getKey(key));
    } catch (error) {
      console.error(`Failed to remove ${key} from localStorage:`, error);
      throw new StorageError(
        StorageErrorType.DELETE_ERROR,
        `Failed to delete key "${key}" from localStorage`,
        error,
        key
      );
    }
  }

  async clear(): Promise<void> {
    try {
      // Only clear keys with our prefix
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.prefix)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key));
    } catch (error) {
      console.error('Failed to clear localStorage:', error);
      throw new StorageError(StorageErrorType.CLEAR_ERROR, 'Failed to clear localStorage', error);
    }
  }

  async has(key: string): Promise<boolean> {
    return localStorage.getItem(this.getKey(key)) !== null;
  }
}

/**
 * Storage Service Factory
 *
 * Creates the appropriate storage service based on environment.
 * Automatically detects Tauri and falls back to localStorage if needed.
 */
export class StorageServiceFactory {
  private static instance: IStorageService | null = null;

  /**
   * Get singleton storage service instance
   * Auto-detects environment and returns appropriate implementation
   */
  static getInstance(): IStorageService {
    if (this.instance) {
      return this.instance;
    }

    // Check if Tauri is available
    const isTauri = typeof window !== 'undefined' && window.__TAURI__;

    if (isTauri) {
      console.log('Using Tauri Storage Service');
      this.instance = new TauriStorageService('store.json');
    } else {
      console.log('Using LocalStorage Service (Tauri not available)');
      this.instance = new LocalStorageService('minzen-');
    }

    return this.instance;
  }

  /**
   * Override the storage service instance
   * Useful for testing or manual configuration
   */
  static setInstance(service: IStorageService): void {
    this.instance = service;
  }

  /**
   * Reset to auto-detection
   */
  static reset(): void {
    this.instance = null;
  }
}

/**
 * Default export - singleton instance
 */
export const storageService = StorageServiceFactory.getInstance();
