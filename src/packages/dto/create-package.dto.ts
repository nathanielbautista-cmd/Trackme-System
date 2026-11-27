import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreatePackageDto {
  @IsInt()
  @IsPositive()
  customerId: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  packageDescription: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive({ message: 'Package weight must be greater than 0.' })
  weight: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  originAddress: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  destinationAddress: string;

  @IsOptional()
  @IsDateString({}, { message: 'estimatedDeliveryDate must be a valid YYYY-MM-DD date string.' })
  estimatedDeliveryDate?: string;
}
