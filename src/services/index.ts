/**
 * Services Module
 *
 * Centralized exports for all business logic services in Minzen.
 * Services provide reusable, testable business logic separated from UI components.
 */

// Storage Service
export {
  type IStorageService,
  TauriStorageService,
  LocalStorageService,
  StorageServiceFactory,
  storageService,
} from './StorageService';

// Notification Service
export {
  type INotificationService,
  type NotificationOptions,
  type ScheduledNotification,
  TauriNotificationService,
  WebNotificationService,
  NotificationServiceFactory,
  notificationService,
} from './notification';

// Search Service
export { type SearchFilters, type SavedFilter, type SearchResult, SearchService, searchService } from './search';
