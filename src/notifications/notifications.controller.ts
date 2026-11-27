import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import {
  CurrentUser,
  JwtUserPayload,
} from '../common/decorators/current-user.decorator';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  // Endpoint 18: GET /api/v1/notifications (Customer own / Admin)
  @Roles(Role.Customer, Role.Admin)
  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(
    @CurrentUser() user: JwtUserPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('isRead') isRead?: string,
    @Query('packageId') packageId?: number,
  ) {
    return this.notificationsService.findAll(
      user,
      page,
      limit,
      isRead,
      packageId,
    );
  }

  // Endpoint 19: POST /api/v1/notifications (Staff / Admin)
  @Roles(Role.Staff, Role.Admin)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createNotificationDto: CreateNotificationDto) {
    return this.notificationsService.create(createNotificationDto);
  }

  // Endpoint 20: DELETE /api/v1/notifications/{id} (Admin only)
  @Roles(Role.Admin)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.notificationsService.remove(id);
  }
}
