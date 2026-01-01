import { useEffect, useState } from 'react';
import { PersistenceQueue } from '../utils/persistence';

/**
 * Persistence Status
 * Tracks the current state of persistence operations
 */
export interface PersistenceStatus {
  isSaving: boolean;
  lastSaved: Date | null;
  lastError: Error | null;
  queueSize: number;
}

/**
 * Persistence Hook Options
 */
export interface UsePersistenceOptions<T> {
  saveFunction: (data: T) => Promise<void>;
  debounceMs?: number;
  maxRetries?: number;
  retryDelayMs?: number;
  onSuccess?: () => void;
  onError?: (error: Error, attempts: number) => void;
}

/**
 * Persistence Hook Result
 */
export interface UsePersistenceResult<T> {
  save: (data: T, rollback?: () => void) => Promise<void>;
  flush: () => Promise<void>;
  clear: () => void;
  status: PersistenceStatus;
}

/**
 * Persistence Hook
 *
 * Provides a React hook interface to the PersistenceQueue system.
 * Manages saving state with debouncing, retry logic, and rollback capability.
 *
 * @example
 * ```tsx
 * const { save, status } = usePersistence({
 *   saveFunction: async (data) => {
 *     await store.set('tasks', data.tasks)
 *     await store.save()
 *   },
 *   debounceMs: 300,
 *   onSuccess: () => toast.success('Saved!'),
 *   onError: (err) => toast.error('Save failed')
 * })
 *
 * // Save with automatic debouncing and retry
 * await save(newState, () => setState(oldState))
 *
 * // Check status
 * if (status.isSaving) {
 *   console.log('Saving...')
 * }
 * ```
 */
export function usePersistence<T = unknown>(options: UsePersistenceOptions<T>): UsePersistenceResult<T> {
  const [queue] = useState(
    () =>
      new PersistenceQueue<T>(options.saveFunction, {
        debounceMs: options.debounceMs,
        maxRetries: options.maxRetries,
        retryDelayMs: options.retryDelayMs,
        onSuccess: options.onSuccess,
        onError: options.onError,
      })
  );

  const [status, setStatus] = useState<PersistenceStatus>({
    isSaving: queue.isSaving,
    lastSaved: queue.lastSaved,
    lastError: queue.lastError,
    queueSize: queue.queueSize,
  });

  // Subscribe to queue status changes
  useEffect(() => {
    const unsubscribe = queue.subscribe(() => {
      setStatus({
        isSaving: queue.isSaving,
        lastSaved: queue.lastSaved,
        lastError: queue.lastError,
        queueSize: queue.queueSize,
      });
    });

    return () => {
      unsubscribe();
      queue.destroy();
    };
  }, [queue]);

  const save = async (data: T, rollback?: () => void): Promise<void> => {
    return queue.enqueue(data, rollback);
  };

  const flush = async (): Promise<void> => {
    return queue.flush();
  };

  const clear = (): void => {
    queue.clear();
  };

  return {
    save,
    flush,
    clear,
    status,
  };
}

/**
 * Auto-Save Hook
 *
 * Automatically saves data whenever it changes, with debouncing.
 * Useful for components that need to persist state on every change.
 *
 * @example
 * ```tsx
 * const [data, setData] = useState(initialData)
 *
 * useAutoSave(data, {
 *   saveFunction: async (d) => await saveToStorage(d),
 *   debounceMs: 500,
 *   enabled: isDirty, // Only save when data is dirty
 * })
 * ```
 */
export interface UseAutoSaveOptions<T> extends UsePersistenceOptions<T> {
  enabled?: boolean;
}

export function useAutoSave<T>(data: T, options: UseAutoSaveOptions<T>): PersistenceStatus {
  const { enabled = true, ...persistenceOptions } = options;
  const { save, status } = usePersistence<T>(persistenceOptions);

  useEffect(() => {
    if (enabled && data !== null && data !== undefined) {
      save(data).catch((error) => {
        console.error('Auto-save failed:', error);
      });
    }
  }, [data, enabled, save]);

  return status;
}
