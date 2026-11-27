import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Driver } from './entities/driver.entity';
import { UserAccount } from '../auth/entities/user-account.entity';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class DriversService {
  constructor(
    @InjectRepository(Driver)
    private readonly driverRepo: Repository<Driver>,
    @InjectRepository(UserAccount)
    private readonly userAccountRepo: Repository<UserAccount>,
  ) {}

  async findAll(page = 1, limit = 10, isAvailable?: string) {
    const take = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const where: any = {};
    if (isAvailable !== undefined && isAvailable !== '') {
      where.isAvailable = isAvailable === 'true' || isAvailable === '1';
    }

    const [drivers, total] = await this.driverRepo.findAndCount({
      where,
      order: { driverId: 'ASC' },
      skip,
      take,
    });

    return {
      drivers,
      meta: {
        total,
        page: Math.max(Number(page) || 1, 1),
        limit: take,
      },
    };
  }

  async create(createDriverDto: CreateDriverDto) {
    const existingEmail = await this.driverRepo.findOne({
      where: { email: createDriverDto.email },
    });
    if (existingEmail) {
      throw new ConflictException('A driver with this email already exists.');
    }

    const existingLicense = await this.driverRepo.findOne({
      where: { licenseNumber: createDriverDto.licenseNumber },
    });
    if (existingLicense) {
      throw new ConflictException('A driver with this license number already exists.');
    }

    const driver = this.driverRepo.create({
      firstName: createDriverDto.firstName,
      lastName: createDriverDto.lastName,
      email: createDriverDto.email,
      phone: createDriverDto.phone,
      licenseNumber: createDriverDto.licenseNumber,
      isAvailable: createDriverDto.isAvailable ?? true,
    });

    const savedDriver = await this.driverRepo.save(driver);

    if (createDriverDto.password) {
      const passwordHash = await bcrypt.hash(createDriverDto.password, 10);
      const userAccount = this.userAccountRepo.create({
        customerId: null,
        driverId: savedDriver.driverId,
        email: savedDriver.email,
        passwordHash,
        role: Role.Driver,
        isActive: true,
      });
      await this.userAccountRepo.save(userAccount);
    }

    return savedDriver;
  }

  async update(id: number, updateDriverDto: UpdateDriverDto) {
    const driver = await this.driverRepo.findOne({
      where: { driverId: id },
    });

    if (!driver) {
      throw new NotFoundException(`Driver with ID ${id} not found.`);
    }

    if (updateDriverDto.email && updateDriverDto.email !== driver.email) {
      const dupEmail = await this.driverRepo.findOne({
        where: { email: updateDriverDto.email },
      });
      if (dupEmail) {
        throw new ConflictException('Email is already in use by another driver.');
      }
    }

    if (
      updateDriverDto.licenseNumber &&
      updateDriverDto.licenseNumber !== driver.licenseNumber
    ) {
      const dupLicense = await this.driverRepo.findOne({
        where: { licenseNumber: updateDriverDto.licenseNumber },
      });
      if (dupLicense) {
        throw new ConflictException(
          'License number is already registered to another driver.',
        );
      }
    }

    Object.assign(driver, updateDriverDto);
    const updated = await this.driverRepo.save(driver);

    if (updateDriverDto.email) {
      await this.userAccountRepo.update(
        { driverId: id },
        { email: updateDriverDto.email },
      );
    }

    return updated;
  }
}
