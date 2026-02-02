import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMedicationDto {
  @ApiProperty({
    description: 'Name',
    example: 'Aspirin',
  })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    description: 'Description',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({
    description: 'Dosage',
    example: '500mg',
  })
  @IsString()
  @MaxLength(50)
  dosage: string;

  @ApiPropertyOptional({
    description: 'Unité',
    example: 'ml | mg | g',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  unit?: string;

  @ApiPropertyOptional({
    description: 'Information additionnelle',
    example: 'Prendre avec de le repas',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  instructions?: string;
}
