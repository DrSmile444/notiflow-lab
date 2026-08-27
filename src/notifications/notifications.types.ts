export type NotificationChannel = 'email' | 'sms' | 'push';

export interface CreateNotificationDto {
  channel: NotificationChannel;
  recipient: string;
  message: string;
}

export interface NotificationRecord {
  id: string;
  channel: NotificationChannel;
  recipient: string;
  message: string;
  formattedMessage: string;
  sentAt: string;
}
