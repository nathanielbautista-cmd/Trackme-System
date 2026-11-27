import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PackagesService } from './packages.service';
import { CreatePackageDto } from './dto/create-package.dto';
import { ReplacePackageDto } from './dto/replace-package.dto';
import { UpdatePackageDto } from './dto/update-package.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { TrackingStatus } from '../common/enums/status.enum';
import {
  CurrentUser,
  JwtUserPayload,
} from '../common/decorators/current-user.decorator';

@Controller('packages')
export class PackagesController {
  constructor(private readonly packagesService: PackagesService) {}

  // Endpoint 7: GET /api/v1/packages (Customer own / Driver assigned / Staff / Admin)
  @Roles(Role.Customer, Role.Driver, Role.Staff, Role.Admin)
  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(
    @CurrentUser() user: JwtUserPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: TrackingStatus,
    @Query('trackingNumber') trackingNumber?: string,
  ) {
    return this.packagesService.findAll(
      user,
      page,
      limit,
      status,
      trackingNumber,
    );
  }

  // Endpoint 8: GET /api/v1/packages/{id} (Customer own / Driver assigned / Staff / Admin)
  @Roles(Role.Customer, Role.Driver, Role.Staff, Role.Admin)
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.packagesService.findOne(id, user);
  }

  // Endpoint 9: POST /api/v1/packages (Staff / Admin)
  @Roles(Role.Staff, Role.Admin)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createPackageDto: CreatePackageDto) {
    return this.packagesService.create(createPackageDto);
  }

  // Endpoint 10: PUT /api/v1/packages/{id} (Staff / Admin)
  @Roles(Role.Staff, Role.Admin)
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  replace(
    @Param('id', ParseIntPipe) id: number,
    @Body() replacePackageDto: ReplacePackageDto,
  ) {
    return this.packagesService.replace(id, replacePackageDto);
  }

  // Endpoint 11: PATCH /api/v1/packages/{id} (Staff / Admin)
  @Roles(Role.Staff, Role.Admin)
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePackageDto: UpdatePackageDto,
  ) {
    return this.packagesService.update(id, updatePackageDto);
  }

  // Endpoint 12: DELETE /api/v1/packages/{id} (Admin only)
  @Roles(Role.Admin)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.packagesService.remove(id);
  }
}
