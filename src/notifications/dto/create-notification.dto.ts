import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { NotificationType } from '../../common/enums/status.enum';

export class CreateNotificationDto {
  @IsInt()
  @IsPositive()
  customerId: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  packageId?: number | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  message: string;

  @IsOptional()
  @IsEnum(NotificationType, {
    message: 'notificationType must be one of: Status Update, Delivery Alert, General',
  })
  notificationType?: NotificationType;
}
