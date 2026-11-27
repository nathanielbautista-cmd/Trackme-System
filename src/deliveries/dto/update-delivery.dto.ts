import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { TrackingStatus } from '../../common/enums/status.enum';

export class UpdateDeliveryDto {
  @IsOptional()
  @IsEnum(TrackingStatus, {
    message: 'deliveryStatus must be one of: Pending, In Transit, Delivered',
  })
  deliveryStatus?: TrackingStatus;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  remarks?: string;

  @IsOptional()
  @IsDateString()
  deliveryDate?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  deliveryAddress?: string;
}
