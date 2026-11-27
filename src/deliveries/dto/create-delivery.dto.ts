import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateDeliveryDto {
  @IsInt()
  @IsPositive()
  packageId: number;

  @IsInt()
  @IsPositive()
  driverId: number;

  @IsOptional()
  @IsDateString({}, { message: 'deliveryDate must be a valid YYYY-MM-DD date string.' })
  deliveryDate?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  deliveryAddress: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  remarks?: string;
}
