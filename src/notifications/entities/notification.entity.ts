import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity';
import { Package } from '../../packages/entities/package.entity';
import { NotificationType } from '../../common/enums/status.enum';

@Entity('Notification')
export class Notification {
  @PrimaryGeneratedColumn({ name: 'NotificationID', type: 'int' })
  notificationId: number;

  @Column({ name: 'CustomerID', type: 'int' })
  customerId: number;

  @Column({ name: 'PackageID', type: 'int', nullable: true })
  packageId: number | null;

  @Column({ name: 'Message', type: 'varchar', length: 255 })
  message: string;

  @Column({
    name: 'NotificationType',
    type: 'enum',
    enum: NotificationType,
    default: NotificationType.StatusUpdate,
  })
  notificationType: NotificationType;

  @Column({ name: 'IsRead', type: 'boolean', default: false })
  isRead: boolean;

  @CreateDateColumn({ name: 'CreatedAt', type: 'datetime' })
  createdAt: Date;

  @ManyToOne(() => Customer, (customer) => customer.notifications, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'CustomerID' })
  customer: Customer;

  @ManyToOne(() => Package, (pkg) => pkg.notifications, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'PackageID' })
  package: Package | null;
}
