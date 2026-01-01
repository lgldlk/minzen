/**
 * Web Notification Service
 *
 * Uses browser's Web Notifications API.
 * Fallback for when Tauri is not available.
 * Extends BaseNotificationService to avoid code duplication.
 */

import { NotificationOptions } from './types';
import { BaseNotificationService } from './BaseNotificationService';

export class WebNotificationService extends BaseNotificationService {
  async isSupported(): Promise<boolean> {
    return 'Notification' in window;
  }

  async requestPermission(): Promise<boolean> {
    const supported = await this.isSupported();
    if (!supported) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  async send(options: NotificationOptions): Promise<void> {
    const hasPermission = await this.requestPermission();
    if (!hasPermission) {
      throw new Error('Notification permission denied');
    }

    new Notification(options.title, {
      body: options.body,
      icon: options.icon,
    });
  }
}
