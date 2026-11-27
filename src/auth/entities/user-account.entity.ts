import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity';
import { Driver } from '../../drivers/entities/driver.entity';
import { Role } from '../../common/enums/role.enum';

@Entity('UserAccount')
export class UserAccount {
  @PrimaryGeneratedColumn({ name: 'UserID', type: 'int' })
  userId: number;

  @Column({ name: 'CustomerID', type: 'int', nullable: true })
  customerId: number | null;

  @Column({ name: 'DriverID', type: 'int', nullable: true })
  driverId: number | null;

  @Column({ name: 'Email', type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ name: 'PasswordHash', type: 'varchar', length: 255, select: false })
  passwordHash: string;

  @Column({
    name: 'Role',
    type: 'enum',
    enum: Role,
  })
  role: Role;

  @Column({ name: 'IsActive', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'CreatedAt', type: 'datetime' })
  createdAt: Date;

  @OneToOne(() => Customer, (customer) => customer.userAccount, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'CustomerID' })
  customer: Customer | null;

  @OneToOne(() => Driver, (driver) => driver.userAccount, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'DriverID' })
  driver: Driver | null;
}
