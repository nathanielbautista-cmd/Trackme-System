import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Package } from './entities/package.entity';
import { Customer } from '../customers/entities/customer.entity';
import { Notification } from '../notifications/entities/notification.entity';
import { CreatePackageDto } from './dto/create-package.dto';
import { ReplacePackageDto } from './dto/replace-package.dto';
import { UpdatePackageDto } from './dto/update-package.dto';
import { TrackingStatus, NotificationType } from '../common/enums/status.enum';
import { Role } from '../common/enums/role.enum';
import { JwtUserPayload } from '../common/decorators/current-user.decorator';

@Injectable()
export class PackagesService {
  constructor(
    @InjectRepository(Package)
    private readonly packageRepo: Repository<Package>,
    @InjectRepository(Customer)
    private readonly customerRepo: Repository<Customer>,
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
  ) {}

  private generateTrackingNumber(): string {
    const year = new Date().getFullYear();
    const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `TRK-${year}-${randomPart}`;
  }

  async findAll(
    currentUser: JwtUserPayload,
    page = 1,
    limit = 10,
    status?: TrackingStatus,
    trackingNumber?: string,
  ) {
    const take = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const qb = this.packageRepo.createQueryBuilder('pkg');

    // Role-based visibility filtering
    if (currentUser.role === Role.Customer) {
      qb.andWhere('pkg.customerId = :customerId', {
        customerId: currentUser.customerId ?? -1,
      });
    } else if (currentUser.role === Role.Driver) {
      qb.innerJoin('pkg.deliveries', 'delivery')
        .andWhere('delivery.driverId = :driverId', {
          driverId: currentUser.driverId ?? -1,
        })
        .distinct(true);
    }

    if (status) {
      qb.andWhere('pkg.status = :status', { status });
    }
    if (trackingNumber) {
      qb.andWhere('pkg.trackingNumber = :trackingNumber', { trackingNumber });
    }

    qb.orderBy('pkg.packageId', 'DESC').skip(skip).take(take);

    const [packages, total] = await qb.getManyAndCount();

    return {
      packages,
      meta: {
        total,
        page: Math.max(Number(page) || 1, 1),
        limit: take,
      },
    };
  }

  async findOne(id: number, currentUser: JwtUserPayload) {
    const pkg = await this.packageRepo.findOne({
      where: { packageId: id },
      relations: ['deliveries'],
    });

    if (!pkg) {
      throw new NotFoundException(`Package with ID ${id} not found.`);
    }

    // Ownership checks for Customer and Driver
    if (
      currentUser.role === Role.Customer &&
      pkg.customerId !== currentUser.customerId
    ) {
      throw new ForbiddenException(
        'Access denied. You can only view packages belonging to your account.',
      );
    }

    if (currentUser.role === Role.Driver) {
      const isAssigned = pkg.deliveries?.some(
        (d) => d.driverId === currentUser.driverId,
      );
      if (!isAssigned) {
        throw new ForbiddenException(
          'Access denied. You are not assigned to any delivery for this package.',
        );
      }
    }

    const { deliveries, ...packageData } = pkg;
    return packageData;
  }

  async create(createPackageDto: CreatePackageDto) {
    const customer = await this.customerRepo.findOne({
      where: { customerId: createPackageDto.customerId },
    });
    if (!customer) {
      throw new NotFoundException(
        `Customer with ID ${createPackageDto.customerId} not found.`,
      );
    }

    let trackingNumber = this.generateTrackingNumber();
    while (
      await this.packageRepo.findOne({ where: { trackingNumber } })
    ) {
      trackingNumber = this.generateTrackingNumber();
    }

    const newPackage = this.packageRepo.create({
      trackingNumber,
      customerId: createPackageDto.customerId,
      packageDescription: createPackageDto.packageDescription,
      weight: createPackageDto.weight,
      originAddress: createPackageDto.originAddress,
      destinationAddress: createPackageDto.destinationAddress,
      status: TrackingStatus.Pending,
      estimatedDeliveryDate: createPackageDto.estimatedDeliveryDate ?? null,
    });

    const saved = await this.packageRepo.save(newPackage);

    // Trigger Notification Process per Activity 03 architecture
    const notification = this.notificationRepo.create({
      customerId: saved.customerId,
      packageId: saved.packageId,
      message: `Package ${saved.trackingNumber} has been registered with status Pending.`,
      notificationType: NotificationType.StatusUpdate,
      isRead: false,
    });
    await this.notificationRepo.save(notification);

    return saved;
  }

  async replace(id: number, replacePackageDto: ReplacePackageDto) {
    const pkg = await this.packageRepo.findOne({
      where: { packageId: id },
    });
    if (!pkg) {
      throw new NotFoundException(`Package with ID ${id} not found.`);
    }

    const customer = await this.customerRepo.findOne({
      where: { customerId: replacePackageDto.customerId },
    });
    if (!customer) {
      throw new NotFoundException(
        `Customer with ID ${replacePackageDto.customerId} not found.`,
      );
    }

    const previousStatus = pkg.status;
    pkg.customerId = replacePackageDto.customerId;
    pkg.packageDescription = replacePackageDto.packageDescription;
    pkg.weight = replacePackageDto.weight;
    pkg.originAddress = replacePackageDto.originAddress;
    pkg.destinationAddress = replacePackageDto.destinationAddress;
    pkg.estimatedDeliveryDate = replacePackageDto.estimatedDeliveryDate ?? null;
    if (replacePackageDto.status) {
      pkg.status = replacePackageDto.status;
    }

    const updated = await this.packageRepo.save(pkg);

    if (replacePackageDto.status && replacePackageDto.status !== previousStatus) {
      await this.notificationRepo.save(
        this.notificationRepo.create({
          customerId: updated.customerId,
          packageId: updated.packageId,
          message: `Package ${updated.trackingNumber} status updated to ${updated.status}.`,
          notificationType: NotificationType.StatusUpdate,
          isRead: false,
        }),
      );
    }

    return updated;
  }

  async update(id: number, updatePackageDto: UpdatePackageDto) {
    const pkg = await this.packageRepo.findOne({
      where: { packageId: id },
    });
    if (!pkg) {
      throw new NotFoundException(`Package with ID ${id} not found.`);
    }

    const previousStatus = pkg.status;
    Object.assign(pkg, updatePackageDto);
    const updated = await this.packageRepo.save(pkg);

    if (updatePackageDto.status && updatePackageDto.status !== previousStatus) {
      await this.notificationRepo.save(
        this.notificationRepo.create({
          customerId: updated.customerId,
          packageId: updated.packageId,
          message: `Package ${updated.trackingNumber} status updated to ${updated.status}.`,
          notificationType: NotificationType.StatusUpdate,
          isRead: false,
        }),
      );
    }

    return updated;
  }

  async remove(id: number) {
    const pkg = await this.packageRepo.findOne({
      where: { packageId: id },
    });
    if (!pkg) {
      throw new NotFoundException(`Package with ID ${id} not found.`);
    }
    await this.packageRepo.remove(pkg);
  }
}
