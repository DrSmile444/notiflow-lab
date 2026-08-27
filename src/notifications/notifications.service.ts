import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import {
  CreateNotificationDto,
  NotificationRecord,
} from './notifications.types';
// `npm run lint` flags this line (`@typescript-eslint/no-require-imports`) and
// always has — nobody's gotten around to migrating this one import yet.
const { formatNotification } = require('./legacy-formatter');

@Injectable()
export class NotificationsService {
  private readonly notifications: NotificationRecord[] = [];

  async create(dto: CreateNotificationDto): Promise<NotificationRecord> {
    const formattedMessage = await this.format(dto);

    const record: NotificationRecord = {
      id: randomUUID(),
      channel: dto.channel,
      recipient: dto.recipient,
      message: dto.message,
      formattedMessage,
      sentAt: new Date().toISOString(),
    };

    this.notifications.push(record);
    return record;
  }

  findAll(): NotificationRecord[] {
    return [...this.notifications];
  }

  private format(dto: CreateNotificationDto): Promise<string> {
    return new Promise((resolve, reject) => {
      formatNotification(
        dto.channel,
        dto,
        (err: Error | null, text: string) => {
          if (err) {
            reject(new BadRequestException(err.message));
            return;
          }
          resolve(text);
        },
      );
    });
  }
}
