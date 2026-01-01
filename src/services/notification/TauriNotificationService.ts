/**
 * Tauri Notification Service
 *
 * Uses Tauri's native notification system for desktop apps.
 * Extends BaseNotificationService to avoid code duplication.
 */

import { getTauriNotificationPlugin } from '../../tauri';
import { NotificationOptions } from './types';
import { BaseNotificationService } from './BaseNotificationService';

export class TauriNotificationService extends BaseNotificationService {
  async isSupported(): Promise<boolean> {
    try {
      return typeof window !== 'undefined' && !!window.__TAURI__;
    } catch {
      return false;
    }
  }

  async requestPermission(): Promise<boolean> {
    try {
      const plugin = await getTauriNotificationPlugin();
      if (!plugin) {
        return false;
      }

      let permission = await plugin.isPermissionGranted();
      if (!permission) {
        const result = await plugin.requestPermission();
        permission = result === 'granted';
      }
      return permission;
    } catch (error) {
      console.error('Failed to request notification permission:', error);
      return false;
    }
  }

  async send(options: NotificationOptions): Promise<void> {
    try {
      const plugin = await getTauriNotificationPlugin();
      if (!plugin) {
        throw new Error('Tauri notification plugin not available');
      }

      const hasPermission = await this.requestPermission();
      if (!hasPermission) {
        throw new Error('Notification permission denied');
      }

      await plugin.sendNotification({
        title: options.title,
        body: options.body,
        icon: options.icon,
      });
    } catch (error) {
      console.error('Failed to send notification:', error);
      throw error;
    }
  }
}
