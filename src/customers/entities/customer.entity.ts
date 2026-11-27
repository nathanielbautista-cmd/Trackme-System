import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Package } from '../../packages/entities/package.entity';
import { Notification } from '../../notifications/entities/notification.entity';
import { UserAccount } from '../../auth/entities/user-account.entity';

@Entity('Customer')
export class Customer {
  @PrimaryGeneratedColumn({ name: 'CustomerID', type: 'int' })
  customerId: number;

  @Column({ name: 'FirstName', type: 'varchar', length: 50 })
  firstName: string;

  @Column({ name: 'LastName', type: 'varchar', length: 50 })
  lastName: string;

  @Column({ name: 'Email', type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ name: 'Phone', type: 'varchar', length: 20 })
  phone: string;

  @Column({ name: 'Address', type: 'varchar', length: 255 })
  address: string;

  @CreateDateColumn({ name: 'CreatedAt', type: 'datetime' })
  createdAt: Date;

  @OneToMany(() => Package, (pkg) => pkg.customer)
  packages: Package[];

  @OneToMany(() => Notification, (notification) => notification.customer)
  notifications: Notification[];

  @OneToOne(() => UserAccount, (account) => account.customer)
  userAccount: UserAccount;
}
