import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Delivery } from '../../deliveries/entities/delivery.entity';
import { UserAccount } from '../../auth/entities/user-account.entity';

@Entity('Driver')
export class Driver {
  @PrimaryGeneratedColumn({ name: 'DriverID', type: 'int' })
  driverId: number;

  @Column({ name: 'FirstName', type: 'varchar', length: 50 })
  firstName: string;

  @Column({ name: 'LastName', type: 'varchar', length: 50 })
  lastName: string;

  @Column({ name: 'Email', type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ name: 'Phone', type: 'varchar', length: 20 })
  phone: string;

  @Column({ name: 'LicenseNumber', type: 'varchar', length: 30, unique: true })
  licenseNumber: string;

  @Column({ name: 'IsAvailable', type: 'boolean', default: true })
  isAvailable: boolean;

  @CreateDateColumn({ name: 'CreatedAt', type: 'datetime' })
  createdAt: Date;

  @OneToMany(() => Delivery, (delivery) => delivery.driver)
  deliveries: Delivery[];

  @OneToOne(() => UserAccount, (account) => account.driver)
  userAccount: UserAccount;
}
