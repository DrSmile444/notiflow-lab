import { BadRequestException } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  let service: NotificationsService;

  beforeEach(() => {
    service = new NotificationsService();
  });

  it('formats and stores an email notification', async () => {
    const record = await service.create({
      channel: 'email',
      recipient: 'dev@example.com',
      message: 'Your build passed',
    });

    expect(record.formattedMessage).toBe(
      'Email to dev@example.com: Your build passed',
    );
    expect(record.channel).toBe('email');
    expect(record.id).toBeDefined();
    expect(record.sentAt).toBeDefined();
  });

  it('formats an sms notification', async () => {
    const record = await service.create({
      channel: 'sms',
      recipient: '+380000000000',
      message: 'OTP: 1234',
    });

    expect(record.formattedMessage).toBe('SMS to +380000000000: OTP: 1234');
  });

  it('formats a push notification', async () => {
    const record = await service.create({
      channel: 'push',
      recipient: 'device-123',
      message: 'You have a new message',
    });

    expect(record.formattedMessage).toBe(
      'Push to device-123: You have a new message',
    );
  });

  it('rejects an unknown channel', async () => {
    await expect(
      service.create({
        channel: 'carrier-pigeon' as any,
        recipient: 'someone',
        message: 'hi',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('lists everything that was sent, in order', async () => {
    await service.create({
      channel: 'email',
      recipient: 'a@x.com',
      message: 'first',
    });
    await service.create({
      channel: 'sms',
      recipient: '+1',
      message: 'second',
    });

    const all = service.findAll();
    expect(all).toHaveLength(2);
    expect(all[0].message).toBe('first');
    expect(all[1].message).toBe('second');
  });
});
