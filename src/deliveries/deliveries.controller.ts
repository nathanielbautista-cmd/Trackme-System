import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { DeliveriesService } from './deliveries.service';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { UpdateDeliveryDto } from './dto/update-delivery.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { TrackingStatus } from '../common/enums/status.enum';
import {
  CurrentUser,
  JwtUserPayload,
} from '../common/decorators/current-user.decorator';

@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  // Endpoint 13: GET /api/v1/deliveries (Driver assigned / Staff / Admin)
  @Roles(Role.Driver, Role.Staff, Role.Admin)
  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(
    @CurrentUser() user: JwtUserPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('deliveryStatus') deliveryStatus?: TrackingStatus,
    @Query('driverId') driverId?: number,
    @Query('packageId') packageId?: number,
  ) {
    return this.deliveriesService.findAll(
      user,
      page,
      limit,
      deliveryStatus,
      driverId,
      packageId,
    );
  }

  // Endpoint 14: GET /api/v1/deliveries/{id} (Driver assigned / Staff / Admin)
  @Roles(Role.Driver, Role.Staff, Role.Admin)
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.deliveriesService.findOne(id, user);
  }

  // Endpoint 15: POST /api/v1/deliveries (Staff / Admin)
  @Roles(Role.Staff, Role.Admin)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createDeliveryDto: CreateDeliveryDto) {
    return this.deliveriesService.create(createDeliveryDto);
  }

  // Endpoint 16: PATCH /api/v1/deliveries/{id} (Driver assigned / Staff / Admin)
  @Roles(Role.Driver, Role.Staff, Role.Admin)
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDeliveryDto: UpdateDeliveryDto,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.deliveriesService.update(id, updateDeliveryDto, user);
  }

  // Endpoint 17: DELETE /api/v1/deliveries/{id} (Admin only)
  @Roles(Role.Admin)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.deliveriesService.remove(id);
  }
}
