import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { TrackingStatus } from '../../common/enums/status.enum';

export class ReplacePackageDto {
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
  @IsEnum(TrackingStatus)
  status?: TrackingStatus;

  @IsOptional()
  @IsDateString()
  estimatedDeliveryDate?: string | null;
}
