import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { Customer } from '../customers/entities/customer.entity';
import { Package } from '../packages/entities/package.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationType } from '../common/enums/status.enum';
import { Role } from '../common/enums/role.enum';
import { JwtUserPayload } from '../common/decorators/current-user.decorator';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
    @InjectRepository(Customer)
    private readonly customerRepo: Repository<Customer>,
    @InjectRepository(Package)
    private readonly packageRepo: Repository<Package>,
  ) {}

  async findAll(
    currentUser: JwtUserPayload,
    page = 1,
    limit = 10,
    isRead?: string,
    packageId?: number,
  ) {
    const take = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const where: any = {};

    // Customer can view only notifications where token customerId matches Notification.customerId
    if (currentUser.role === Role.Customer) {
      where.customerId = currentUser.customerId ?? -1;
    }

    if (isRead !== undefined && isRead !== '') {
      where.isRead = isRead === 'true' || isRead === '1';
    }
    if (packageId) {
      where.packageId = Number(packageId);
    }

    const [notifications, total] = await this.notificationRepo.findAndCount({
      where,
      order: { notificationId: 'DESC' },
      skip,
      take,
    });

    return {
      notifications,
      meta: {
        total,
        page: Math.max(Number(page) || 1, 1),
        limit: take,
      },
    };
  }

  async create(createNotificationDto: CreateNotificationDto) {
    const customer = await this.customerRepo.findOne({
      where: { customerId: createNotificationDto.customerId },
    });
    if (!customer) {
      throw new NotFoundException(
        `Customer with ID ${createNotificationDto.customerId} not found.`,
      );
    }

    if (createNotificationDto.packageId) {
      const pkg = await this.packageRepo.findOne({
        where: { packageId: createNotificationDto.packageId },
      });
      if (!pkg) {
        throw new NotFoundException(
          `Package with ID ${createNotificationDto.packageId} not found.`,
        );
      }
    }

    const notification = this.notificationRepo.create({
      customerId: createNotificationDto.customerId,
      packageId: createNotificationDto.packageId ?? null,
      message: createNotificationDto.message,
      notificationType:
        createNotificationDto.notificationType ?? NotificationType.StatusUpdate,
      isRead: false,
    });

    return this.notificationRepo.save(notification);
  }

  async remove(id: number) {
    const notification = await this.notificationRepo.findOne({
      where: { notificationId: id },
    });
    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found.`);
    }
    await this.notificationRepo.remove(notification);
  }
}
