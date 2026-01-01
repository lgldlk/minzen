/**
 * Persistence Manager
 *
 * Manages data persistence with debouncing, queuing, and retry logic.
 * Prevents race conditions by processing saves sequentially.
 */

import { Queue, QueueItem, QueueOptions, TimerHandle } from './Queue';

type SaveFunction<T> = (data: T) => Promise<void>;
type RollbackFunction = () => void;

export interface PersistenceOptions extends QueueOptions {
  debounceMs?: number;
}

export class PersistenceManager<T = unknown> {
  private queue: Queue<T>;
  private isProcessing = false;
  private debounceTimer: TimerHandle | null = null;
  private saveFunction: SaveFunction<T>;
  private debounceMs: number;

  // Status tracking
  private _isSaving = false;
  private _lastSaved: Date | null = null;
  private _lastError: Error | null = null;
  private statusListeners: Set<() => void> = new Set();

  constructor(saveFunction: SaveFunction<T>, options: PersistenceOptions = {}) {
    this.saveFunction = saveFunction;
    this.debounceMs = options.debounceMs ?? 300;
    this.queue = new Queue<T>({
      maxRetries: options.maxRetries,
      retryDelayMs: options.retryDelayMs,
      onError: options.onError,
      onSuccess: options.onSuccess,
    });
  }

  /**
   * Enqueue data to be saved
   * Returns a promise that resolves when the data is successfully saved
   */
  enqueue(data: T, rollback?: RollbackFunction): Promise<void> {
    return new Promise((resolve, reject) => {
      // Add to queue
      const item: QueueItem<T> = {
        data,
        resolve,
        reject,
        rollback,
        attempts: 0,
      };
      this.queue.enqueue(item);

      // Clear existing debounce timer
      if (this.debounceTimer) {
        clearTimeout(this.debounceTimer);
      }

      // Start debounced processing
      this.debounceTimer = setTimeout(() => {
        this.processQueue();
      }, this.debounceMs);
    });
  }

  /**
   * Process the queue sequentially
   * Only processes one item at a time to prevent race conditions
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.queue.isEmpty) {
      return;
    }

    this.isProcessing = true;
    this._isSaving = true;
    this.notifyStatusListeners();

    while (!this.queue.isEmpty) {
      // Get the oldest item (FIFO)
      const item = this.queue.peek();
      if (!item) break;

      try {
        // Attempt to save
        await this.saveFunction(item.data);

        // Success - remove from queue and resolve
        this.queue.dequeue();
        this._lastSaved = new Date();
        this._lastError = null;
        this.queue.triggerSuccess();
        item.resolve();
      } catch (error) {
        // Increment attempts
        item.attempts++;

        if (item.attempts >= this.queue.maxRetries) {
          // Max retries reached - fail permanently
          const err = error instanceof Error ? error : new Error(String(error));
          this._lastError = err;
          this.queue.triggerError(err, item.attempts);

          // Execute rollback if provided
          if (item.rollback) {
            try {
              item.rollback();
            } catch (rollbackError) {
              console.error('Rollback failed:', rollbackError);
            }
          }

          // Remove from queue and reject
          this.queue.dequeue();
          item.reject(err);
        } else {
          // Retry with exponential backoff
          const delay = this.queue.retryDelay * Math.pow(2, item.attempts - 1);
          console.warn(`Save failed (attempt ${item.attempts}/${this.queue.maxRetries}). Retrying in ${delay}ms...`);

          await Queue.sleep(delay);
          // Item stays in queue for retry
        }
      }
    }

    this.isProcessing = false;
    this._isSaving = false;
    this.notifyStatusListeners();
  }

  /**
   * Flush the queue immediately (skip debounce)
   * Useful for critical moments like app shutdown
   */
  async flush(): Promise<void> {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    await this.processQueue();
  }

  /**
   * Clear all pending operations
   * Rejects all promises in the queue
   */
  clear(): void {
    this.queue.clear();
    this._isSaving = false;
    this.notifyStatusListeners();
  }

  /**
   * Get queue size
   */
  get queueSize(): number {
    return this.queue.size;
  }

  /**
   * Get saving status
   */
  get isSaving(): boolean {
    return this._isSaving;
  }

  /**
   * Get last successful save timestamp
   */
  get lastSaved(): Date | null {
    return this._lastSaved;
  }

  /**
   * Get last error
   */
  get lastError(): Error | null {
    return this._lastError;
  }

  /**
   * Subscribe to status changes
   */
  subscribe(listener: () => void): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  /**
   * Notify all listeners of status change
   */
  private notifyStatusListeners(): void {
    this.statusListeners.forEach((listener) => listener());
  }

  /**
   * Destroy the manager and clean up
   */
  destroy(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    this.queue.destroy();
    this.statusListeners.clear();
  }
}

/**
 * Create a debounced function that uses the persistence manager
 * Useful for direct integration with Zustand
 */
export function createDebouncedPersist<T>(
  saveFunction: SaveFunction<T>,
  options?: PersistenceOptions
): (data: T, rollback?: RollbackFunction) => Promise<void> {
  const manager = new PersistenceManager(saveFunction, options);

  return (data: T, rollback?: RollbackFunction) => {
    return manager.enqueue(data, rollback);
  };
}
