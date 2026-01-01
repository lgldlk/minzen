/**
 * Notification Service Types
 *
 * Shared types for notification services.
 */

export interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  sound?: boolean;
}

export interface ScheduledNotification {
  id: string;
  taskId: string;
  scheduledTime: Date;
  options: NotificationOptions;
}

/**
 * Notification Service Interface
 */
export interface INotificationService {
  /**
   * Check if notifications are supported
   */
  isSupported(): Promise<boolean>;

  /**
   * Request notification permissions
   */
  requestPermission(): Promise<boolean>;

  /**
   * Send immediate notification
   */
  send(options: NotificationOptions): Promise<void>;

  /**
   * Schedule a notification for future delivery
   */
  schedule(id: string, taskId: string, time: Date, options: NotificationOptions): Promise<string>;

  /**
   * Cancel a scheduled notification
   */
  cancel(notificationId: string): Promise<void>;

  /**
   * Get all pending notifications
   */
  getPending(): Promise<ScheduledNotification[]>;

  /**
   * Clear all pending notifications
   */
  clearAll(): Promise<void>;
}
