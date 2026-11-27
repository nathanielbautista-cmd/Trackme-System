import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { DriversService } from './drivers.service';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  // Endpoint 4: GET /api/v1/drivers (Staff / Admin)
  @Roles(Role.Staff, Role.Admin)
  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('isAvailable') isAvailable?: string,
  ) {
    return this.driversService.findAll(page, limit, isAvailable);
  }

  // Endpoint 5: POST /api/v1/drivers (Admin only)
  @Roles(Role.Admin)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createDriverDto: CreateDriverDto) {
    return this.driversService.create(createDriverDto);
  }

  // Endpoint 6: PATCH /api/v1/drivers/{id} (Admin only)
  @Roles(Role.Admin)
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDriverDto: UpdateDriverDto,
  ) {
    return this.driversService.update(id, updateDriverDto);
  }
}
