/**
 * Notification Service Factory
 *
 * Creates the appropriate notification service based on environment.
 */

import { INotificationService } from './types';
import { TauriNotificationService } from './TauriNotificationService';
import { WebNotificationService } from './WebNotificationService';

export class NotificationServiceFactory {
  private static instance: INotificationService | null = null;

  static getInstance(): INotificationService {
    if (this.instance) {
      return this.instance;
    }

    const isTauri = typeof window !== 'undefined' && window.__TAURI__;

    if (isTauri) {
      console.log('Using Tauri Notification Service');
      this.instance = new TauriNotificationService();
    } else {
      console.log('Using Web Notification Service');
      this.instance = new WebNotificationService();
    }

    return this.instance;
  }

  static setInstance(service: INotificationService): void {
    this.instance = service;
  }

  static reset(): void {
    this.instance = null;
  }
}

/**
 * Default export - singleton instance
 */
export const notificationService = NotificationServiceFactory.getInstance();
