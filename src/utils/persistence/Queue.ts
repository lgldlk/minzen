/**
 * Generic Queue Data Structure
 *
 * FIFO queue with retry logic and status tracking.
 * Reusable across the application.
 */

export type TimerHandle = ReturnType<typeof setTimeout>;

export interface QueueItem<T> {
  data: T;
  resolve: () => void;
  reject: (error: Error) => void;
  rollback?: () => void;
  attempts: number;
}

export interface QueueOptions {
  maxRetries?: number;
  retryDelayMs?: number;
  onError?: (error: Error, attempts: number) => void;
  onSuccess?: () => void;
}

export class Queue<T = unknown> {
  private items: QueueItem<T>[] = [];
  private options: Required<QueueOptions>;
  private listeners: Set<() => void> = new Set();

  constructor(options: QueueOptions = {}) {
    this.options = {
      maxRetries: options.maxRetries ?? 3,
      retryDelayMs: options.retryDelayMs ?? 1000,
      onError: options.onError ?? (() => {}),
      onSuccess: options.onSuccess ?? (() => {}),
    };
  }

  /**
   * Add item to queue
   */
  enqueue(item: QueueItem<T>): void {
    this.items.push(item);
    this.notifyListeners();
  }

  /**
   * Remove and return the first item
   */
  dequeue(): QueueItem<T> | undefined {
    const item = this.items.shift();
    this.notifyListeners();
    return item;
  }

  /**
   * Get the first item without removing it
   */
  peek(): QueueItem<T> | undefined {
    return this.items[0];
  }

  /**
   * Clear all items
   */
  clear(): void {
    const error = new Error('Queue cleared');
    this.items.forEach((item) => item.reject(error));
    this.items = [];
    this.notifyListeners();
  }

  /**
   * Get queue size
   */
  get size(): number {
    return this.items.length;
  }

  /**
   * Check if queue is empty
   */
  get isEmpty(): boolean {
    return this.items.length === 0;
  }

  /**
   * Get max retries setting
   */
  get maxRetries(): number {
    return this.options.maxRetries;
  }

  /**
   * Get retry delay setting
   */
  get retryDelay(): number {
    return this.options.retryDelayMs;
  }

  /**
   * Trigger error callback
   */
  triggerError(error: Error, attempts: number): void {
    this.options.onError(error, attempts);
  }

  /**
   * Trigger success callback
   */
  triggerSuccess(): void {
    this.options.onSuccess();
  }

  /**
   * Subscribe to queue changes
   */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Notify all listeners of queue change
   */
  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener());
  }

  /**
   * Destroy the queue
   */
  destroy(): void {
    this.clear();
    this.listeners.clear();
  }

  /**
   * Sleep utility for retry delays
   */
  static sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
