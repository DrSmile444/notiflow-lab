import { Body, Controller, Get, Post } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import {
  CreateNotificationDto,
  NotificationRecord,
} from './notifications.types';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  create(@Body() dto: CreateNotificationDto): Promise<NotificationRecord> {
    return this.notificationsService.create(dto);
  }

  @Get()
  findAll(): NotificationRecord[] {
    return this.notificationsService.findAll();
  }
}
