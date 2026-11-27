import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Check,
} from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity';
import { Delivery } from '../../deliveries/entities/delivery.entity';
import { Notification } from '../../notifications/entities/notification.entity';
import { TrackingStatus } from '../../common/enums/status.enum';

@Entity('Package')
@Check(`"Weight" > 0`)
export class Package {
  @PrimaryGeneratedColumn({ name: 'PackageID', type: 'int' })
  packageId: number;

  @Column({ name: 'TrackingNumber', type: 'varchar', length: 30, unique: true })
  trackingNumber: string;

  @Column({ name: 'CustomerID', type: 'int' })
  customerId: number;

  @Column({ name: 'PackageDescription', type: 'varchar', length: 255 })
  packageDescription: string;

  @Column({
    name: 'Weight',
    type: 'decimal',
    precision: 8,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  weight: number;

  @Column({ name: 'OriginAddress', type: 'varchar', length: 255 })
  originAddress: string;

  @Column({ name: 'DestinationAddress', type: 'varchar', length: 255 })
  destinationAddress: string;

  @Column({
    name: 'Status',
    type: 'enum',
    enum: TrackingStatus,
    default: TrackingStatus.Pending,
  })
  status: TrackingStatus;

  @CreateDateColumn({ name: 'DateRegistered', type: 'datetime' })
  dateRegistered: Date;

  @Column({ name: 'EstimatedDeliveryDate', type: 'date', nullable: true })
  estimatedDeliveryDate: string | null;

  @ManyToOne(() => Customer, (customer) => customer.packages, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'CustomerID' })
  customer: Customer;

  @OneToMany(() => Delivery, (delivery) => delivery.package)
  deliveries: Delivery[];

  @OneToMany(() => Notification, (notification) => notification.package)
  notifications: Notification[];
}
