import { Injectable, signal } from '@angular/core';

export type NotificationType = 'success' | 'error' | 'info';

export interface NotificationMessage {
  text: string;
  type: NotificationType;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  notification = signal<NotificationMessage | null>(null);
  private timeoutId: any;

  show(text: string, type: NotificationType = 'success', duration = 3000): void {
    if (this.timeoutId) clearTimeout(this.timeoutId);

    this.notification.set({ text, type });

    this.timeoutId = setTimeout(() => {
      this.notification.set(null);
    }, duration);
  }
}
