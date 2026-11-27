import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Package } from '../../packages/entities/package.entity';
import { Driver } from '../../drivers/entities/driver.entity';
import { TrackingStatus } from '../../common/enums/status.enum';

@Entity('Delivery')
export class Delivery {
  @PrimaryGeneratedColumn({ name: 'DeliveryID', type: 'int' })
  deliveryId: number;

  @Column({ name: 'PackageID', type: 'int' })
  packageId: number;

  @Column({ name: 'DriverID', type: 'int' })
  driverId: number;

  @Column({ name: 'DeliveryDate', type: 'date', nullable: true })
  deliveryDate: string | null;

  @Column({
    name: 'DeliveryStatus',
    type: 'enum',
    enum: TrackingStatus,
    default: TrackingStatus.Pending,
  })
  deliveryStatus: TrackingStatus;

  @Column({ name: 'DeliveryAddress', type: 'varchar', length: 255 })
  deliveryAddress: string;

  @Column({ name: 'Remarks', type: 'varchar', length: 255, nullable: true })
  remarks: string | null;

  @UpdateDateColumn({ name: 'UpdatedAt', type: 'datetime' })
  updatedAt: Date;

  @ManyToOne(() => Package, (pkg) => pkg.deliveries, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'PackageID' })
  package: Package;

  @ManyToOne(() => Driver, (driver) => driver.deliveries, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'DriverID' })
  driver: Driver;
}
