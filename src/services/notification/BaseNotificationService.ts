/**
 * Base Notification Service
 *
 * Abstract base class that consolidates common notification scheduling logic.
 * Eliminates ~100 lines of duplicate code between Tauri and Web notification services.
 */

import { INotificationService, NotificationOptions, ScheduledNotification } from './types';

type TimerHandle = ReturnType<typeof setTimeout>;

/**
 * Abstract base class for notification services
 *
 * Provides common implementation for scheduling, canceling, and managing notifications.
 * Subclasses only need to implement the platform-specific send() method.
 */
export abstract class BaseNotificationService implements INotificationService {
  protected scheduled: Map<string, ScheduledNotification> = new Map();
  protected timers: Map<string, TimerHandle> = new Map();

  /**
   * Check if notifications are supported on this platform
   * Must be implemented by subclasses
   */
  abstract isSupported(): Promise<boolean>;

  /**
   * Request notification permission from the user
   * Must be implemented by subclasses
   */
  abstract requestPermission(): Promise<boolean>;

  /**
   * Send a notification immediately
   * Must be implemented by subclasses
   *
   * @param options - Notification options (title, body, icon)
   */
  abstract send(options: NotificationOptions): Promise<void>;

  /**
   * Schedule a notification to be sent at a specific time
   *
   * This implementation is shared across all notification services.
   *
   * @param id - Unique identifier for the notification
   * @param taskId - ID of the associated task
   * @param time - When to send the notification
   * @param options - Notification options
   * @returns The notification ID
   */
  async schedule(id: string, taskId: string, time: Date, options: NotificationOptions): Promise<string> {
    const notificationId = id;
    const now = new Date();
    const delay = time.getTime() - now.getTime();

    // If the scheduled time has already passed, send immediately
    if (delay <= 0) {
      await this.send(options);
      return notificationId;
    }

    // Store the scheduled notification
    const scheduled: ScheduledNotification = {
      id: notificationId,
      taskId,
      scheduledTime: time,
      options,
    };

    this.scheduled.set(notificationId, scheduled);

    // Set a timer to send the notification
    const timer = setTimeout(async () => {
      try {
        await this.send(options);
      } catch (error) {
        console.error(`Failed to send scheduled notification ${notificationId}:`, error);
      } finally {
        // Clean up after sending
        this.scheduled.delete(notificationId);
        this.timers.delete(notificationId);
      }
    }, delay);

    this.timers.set(notificationId, timer);

    return notificationId;
  }

  /**
   * Cancel a scheduled notification
   *
   * @param notificationId - ID of the notification to cancel
   */
  async cancel(notificationId: string): Promise<void> {
    const timer = this.timers.get(notificationId);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(notificationId);
    }
    this.scheduled.delete(notificationId);
  }

  /**
   * Get all pending (scheduled but not yet sent) notifications
   *
   * @returns Array of scheduled notifications
   */
  async getPending(): Promise<ScheduledNotification[]> {
    return Array.from(this.scheduled.values());
  }

  /**
   * Clear all scheduled notifications
   */
  async clearAll(): Promise<void> {
    // Cancel all timers
    for (const timer of this.timers.values()) {
      clearTimeout(timer);
    }

    // Clear the maps
    this.timers.clear();
    this.scheduled.clear();
  }

  /**
   * Reschedule a notification to a new time
   *
   * Helper method that cancels the existing notification and schedules a new one.
   *
   * @param id - Notification ID
   * @param taskId - Task ID
   * @param newTime - New scheduled time
   * @param options - Notification options
   * @returns The notification ID
   */
  async reschedule(id: string, taskId: string, newTime: Date, options: NotificationOptions): Promise<string> {
    await this.cancel(id);
    return this.schedule(id, taskId, newTime, options);
  }

  /**
   * Get the scheduled time for a notification
   *
   * @param notificationId - Notification ID
   * @returns The scheduled time, or null if not found
   */
  getScheduledTime(notificationId: string): Date | null {
    const notification = this.scheduled.get(notificationId);
    return notification ? notification.scheduledTime : null;
  }

  /**
   * Check if a notification is scheduled
   *
   * @param notificationId - Notification ID
   * @returns true if the notification is scheduled
   */
  isScheduled(notificationId: string): boolean {
    return this.scheduled.has(notificationId);
  }

  /**
   * Get the number of pending notifications
   *
   * @returns Count of scheduled notifications
   */
  getPendingCount(): number {
    return this.scheduled.size;
  }
}
