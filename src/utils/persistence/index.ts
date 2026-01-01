/**
 * Persistence Module
 *
 * Exports persistence utilities.
 */

export { Queue } from './Queue';
export type { QueueItem, QueueOptions, TimerHandle } from './Queue';

export { PersistenceManager, createDebouncedPersist } from './PersistenceManager';
export type { PersistenceOptions } from './PersistenceManager';

// Re-export PersistenceQueue for backward compatibility
export { PersistenceManager as PersistenceQueue } from './PersistenceManager';
