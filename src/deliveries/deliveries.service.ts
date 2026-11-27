import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Delivery } from './entities/delivery.entity';
import { Package } from '../packages/entities/package.entity';
import { Driver } from '../drivers/entities/driver.entity';
import { Notification } from '../notifications/entities/notification.entity';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { UpdateDeliveryDto } from './dto/update-delivery.dto';
import { TrackingStatus, NotificationType } from '../common/enums/status.enum';
import { Role } from '../common/enums/role.enum';
import { JwtUserPayload } from '../common/decorators/current-user.decorator';

@Injectable()
export class DeliveriesService {
  constructor(
    @InjectRepository(Delivery)
    private readonly deliveryRepo: Repository<Delivery>,
    @InjectRepository(Package)
    private readonly packageRepo: Repository<Package>,
    @InjectRepository(Driver)
    private readonly driverRepo: Repository<Driver>,
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
  ) {}

  async findAll(
    currentUser: JwtUserPayload,
    page = 1,
    limit = 10,
    deliveryStatus?: TrackingStatus,
    driverId?: number,
    packageId?: number,
  ) {
    const take = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const where: any = {};

    // Driver can only view assigned deliveries
    if (currentUser.role === Role.Driver) {
      where.driverId = currentUser.driverId ?? -1;
    } else if (driverId) {
      where.driverId = Number(driverId);
    }

    if (deliveryStatus) {
      where.deliveryStatus = deliveryStatus;
    }
    if (packageId) {
      where.packageId = Number(packageId);
    }

    const [deliveries, total] = await this.deliveryRepo.findAndCount({
      where,
      order: { deliveryId: 'DESC' },
      skip,
      take,
    });

    return {
      deliveries,
      meta: {
        total,
        page: Math.max(Number(page) || 1, 1),
        limit: take,
      },
    };
  }

  async findOne(id: number, currentUser: JwtUserPayload) {
    const delivery = await this.deliveryRepo.findOne({
      where: { deliveryId: id },
    });

    if (!delivery) {
      throw new NotFoundException(`Delivery with ID ${id} not found.`);
    }

    if (
      currentUser.role === Role.Driver &&
      delivery.driverId !== currentUser.driverId
    ) {
      throw new ForbiddenException(
        'Access denied. Drivers may only view deliveries assigned to them.',
      );
    }

    return delivery;
  }

  async create(createDeliveryDto: CreateDeliveryDto) {
    const pkg = await this.packageRepo.findOne({
      where: { packageId: createDeliveryDto.packageId },
    });
    if (!pkg) {
      throw new NotFoundException(
        `Package with ID ${createDeliveryDto.packageId} not found.`,
      );
    }

    const driver = await this.driverRepo.findOne({
      where: { driverId: createDeliveryDto.driverId },
    });
    if (!driver) {
      throw new NotFoundException(
        `Driver with ID ${createDeliveryDto.driverId} not found.`,
      );
    }

    const delivery = this.deliveryRepo.create({
      packageId: createDeliveryDto.packageId,
      driverId: createDeliveryDto.driverId,
      deliveryDate: createDeliveryDto.deliveryDate ?? null,
      deliveryStatus: TrackingStatus.Pending,
      deliveryAddress: createDeliveryDto.deliveryAddress,
      remarks: createDeliveryDto.remarks ?? null,
    });

    const saved = await this.deliveryRepo.save(delivery);

    // Notify customer of scheduled delivery assignment
    await this.notificationRepo.save(
      this.notificationRepo.create({
        customerId: pkg.customerId,
        packageId: pkg.packageId,
        message: `Delivery assigned for package ${pkg.trackingNumber} (Driver: ${driver.firstName} ${driver.lastName}).`,
        notificationType: NotificationType.DeliveryAlert,
        isRead: false,
      }),
    );

    return saved;
  }

  async update(
    id: number,
    updateDeliveryDto: UpdateDeliveryDto,
    currentUser: JwtUserPayload,
  ) {
    const delivery = await this.deliveryRepo.findOne({
      where: { deliveryId: id },
    });

    if (!delivery) {
      throw new NotFoundException(`Delivery with ID ${id} not found.`);
    }

    if (
      currentUser.role === Role.Driver &&
      delivery.driverId !== currentUser.driverId
    ) {
      throw new ForbiddenException(
        'Access denied. Drivers may only update deliveries assigned to them.',
      );
    }

    const previousStatus = delivery.deliveryStatus;
    Object.assign(delivery, updateDeliveryDto);
    const updated = await this.deliveryRepo.save(delivery);

    // Synchronize Package status and notify customer when deliveryStatus changes
    if (
      updateDeliveryDto.deliveryStatus &&
      updateDeliveryDto.deliveryStatus !== previousStatus
    ) {
      const pkg = await this.packageRepo.findOne({
        where: { packageId: delivery.packageId },
      });

      if (pkg) {
        pkg.status = updateDeliveryDto.deliveryStatus;
        await this.packageRepo.save(pkg);

        await this.notificationRepo.save(
          this.notificationRepo.create({
            customerId: pkg.customerId,
            packageId: pkg.packageId,
            message: `Delivery update for package ${pkg.trackingNumber}: status is now ${updated.deliveryStatus}.`,
            notificationType: NotificationType.DeliveryAlert,
            isRead: false,
          }),
        );
      }
    }

    return updated;
  }

  async remove(id: number) {
    const delivery = await this.deliveryRepo.findOne({
      where: { deliveryId: id },
    });
    if (!delivery) {
      throw new NotFoundException(`Delivery with ID ${id} not found.`);
    }
    await this.deliveryRepo.remove(delivery);
  }
}
