import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@Injectable()
export class SchedulesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(userId: string, dto: CreateScheduleDto) {
    await this.verifyMedicationOwnership(dto.medicationId, userId);

    const schedule = await this.prisma.schedule.create({
      data: {
        ...dto,
        startDate: new Date(dto.startDate),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
      },
    });

    // Generate notifications immediately so the user sees the reminder right away
    await this.notificationsService.generateNotifications();

    return schedule;
  }

  async findAllByMedication(medicationId: string, userId: string) {
    await this.verifyMedicationOwnership(medicationId, userId);

    return this.prisma.schedule.findMany({
      where: { medicationId },
      orderBy: { time: 'asc' },
    });
  }

  async findTodaySchedules(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.prisma.schedule.findMany({
      where: {
        medication: { userId },
        startDate: { lte: tomorrow },
        OR: [{ endDate: null }, { endDate: { gte: today } }],
      },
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
      orderBy: { time: 'asc' },
    });
  }

  async findOne(id: string, userId: string) {
    const schedule = await this.prisma.schedule.findUnique({
      where: { id },
      include: { medication: true },
    });

    if (!schedule) throw new NotFoundException('Schedule not found');
    if (schedule.medication.userId !== userId) throw new ForbiddenException();

    return schedule;
  }

  async update(id: string, userId: string, dto: UpdateScheduleDto) {
    await this.findOne(id, userId);

    return this.prisma.schedule.update({
      where: { id },
      data: {
        ...dto,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.prisma.schedule.delete({ where: { id } });
  }

  private async verifyMedicationOwnership(
    medicationId: string,
    userId: string,
  ) {
    const medication = await this.prisma.medication.findUnique({
      where: { id: medicationId },
    });

    if (!medication) throw new NotFoundException('Medication not found');
    if (medication.userId !== userId) throw new ForbiddenException();
  }
}
