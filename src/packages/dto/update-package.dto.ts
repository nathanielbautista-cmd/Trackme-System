import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { TrackingStatus } from '../../common/enums/status.enum';

export class UpdatePackageDto {
  @IsOptional()
  @IsEnum(TrackingStatus, {
    message: 'status must be one of: Pending, In Transit, Delivered',
  })
  status?: TrackingStatus;

  @IsOptional()
  @IsDateString()
  estimatedDeliveryDate?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  destinationAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  packageDescription?: string;
}
