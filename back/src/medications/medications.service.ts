import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMedicationDto } from './dto/create-medication.dto';
import { UpdateMedicationDto } from './dto/update-medication.dto';

@Injectable()
export class MedicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, createMedicationDto: CreateMedicationDto) {
    return this.prisma.medication.create({
      data: {
        ...createMedicationDto,
        userId,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.medication.findMany({
      where: { userId },
      include: {
        schedules: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const medication = await this.prisma.medication.findUnique({
      where: { id },
      include: {
        schedules: true,
      },
    });

    if (!medication) {
      throw new NotFoundException('Medication not found');
    }

    if (medication.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return medication;
  }

  async update(
    id: string,
    userId: string,
    updateMedicationDto: UpdateMedicationDto,
  ) {
    // Check user
    await this.findOne(id, userId);

    return this.prisma.medication.update({
      where: { id },
      data: updateMedicationDto,
    });
  }

  async remove(id: string, userId: string) {
    // Check user
    await this.findOne(id, userId);

    return this.prisma.medication.delete({
      where: { id },
    });
  }
}
