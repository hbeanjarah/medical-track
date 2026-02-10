import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationStatus } from '../generated/prisma/client';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async generateNotifications() {
    this.logger.log('Starting notification generation...');

    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const schedules = await this.prisma.schedule.findMany({
      where: {
        isActive: true,
        startDate: { lte: tomorrow },
        OR: [{ endDate: null }, { endDate: { gte: now } }],
      },
      include: {
        medication: {
          select: { userId: true },
        },
      },
    });

    let created = 0;

    for (const schedule of schedules) {
      const [hours, minutes] = schedule.time.split(':').map(Number);

      // Always generate today's notification (even if time has passed — shows as missed)
      const todayTime = new Date();
      todayTime.setHours(hours, minutes, 0, 0);

      const timesToCreate = [todayTime];

      // If today's time has passed, also pre-generate for tomorrow
      if (todayTime < now) {
        const tomorrowTime = new Date(todayTime);
        tomorrowTime.setDate(tomorrowTime.getDate() + 1);
        if (tomorrowTime <= tomorrow) {
          timesToCreate.push(tomorrowTime);
        }
      }

      for (const notificationTime of timesToCreate) {
        const existing = await this.prisma.notification.findFirst({
          where: {
            scheduleId: schedule.id,
            scheduledFor: notificationTime,
          },
        });

        if (!existing) {
          await this.prisma.notification.create({
            data: {
              scheduleId: schedule.id,
              userId: schedule.medication.userId,
              scheduledFor: notificationTime,
              status: NotificationStatus.PENDING,
            },
          });
          created++;
        }
      }
    }

    this.logger.log(`Generated ${created} notifications`);
  }

  async findTodayForUser(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.prisma.notification.findMany({
      where: {
        userId,
        scheduledFor: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        schedule: {
          include: {
            medication: {
              select: {
                id: true,
                name: true,
                dosage: true,
                unit: true,
                instructions: true,
              },
            },
          },
        },
      },
      orderBy: { scheduledFor: 'asc' },
    });
  }

  async markAsTaken(id: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id },
    });

    if (!notification || notification.userId !== userId) {
      throw new NotFoundException('Notification not found');
    }

    return this.prisma.notification.update({
      where: { id },
      data: {
        status: NotificationStatus.ACKNOWLEDGED,
        acknowledgedAt: new Date(),
      },
    });
  }

  async markAsSkipped(id: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id },
    });

    if (!notification || notification.userId !== userId) {
      throw new NotFoundException('Notification not found');
    }

    return this.prisma.notification.update({
      where: { id },
      data: {
        status: NotificationStatus.SENT, // Using SENT as "skipped"
      },
    });
  }

  async triggerGeneration() {
    await this.generateNotifications();
    return { message: 'Notification generation completed' };
  }
}
