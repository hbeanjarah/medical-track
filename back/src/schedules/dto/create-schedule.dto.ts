import {
  IsString,
  IsEnum,
  IsDateString,
  IsOptional,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum Frequency {
  DAILY = 'DAILY',
  TWICE_DAILY = 'TWICE_DAILY',
  THREE_TIMES_DAILY = 'THREE_TIMES_DAILY',
}

export class CreateScheduleDto {
  @ApiProperty({ example: 'medication-uuid' })
  @IsString()
  medicationId: string;

  @ApiProperty({ enum: Frequency, example: Frequency.DAILY })
  @IsEnum(Frequency)
  frequency: Frequency;

  @ApiProperty({ example: '08:00' })
  @IsString()
  @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Time must be HH:MM format',
  })
  time: string;

  @ApiProperty({ example: '2026-02-01' })
  @IsDateString()
  startDate: string;

  @ApiPropertyOptional({ example: '2026-03-01' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
