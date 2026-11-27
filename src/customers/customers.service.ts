import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Customer } from './entities/customer.entity';
import { UserAccount } from '../auth/entities/user-account.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { Role } from '../common/enums/role.enum';
import { JwtUserPayload } from '../common/decorators/current-user.decorator';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepo: Repository<Customer>,
    @InjectRepository(UserAccount)
    private readonly userAccountRepo: Repository<UserAccount>,
  ) {}

  async findAll(page = 1, limit = 10) {
    const take = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const [customers, total] = await this.customerRepo.findAndCount({
      order: { customerId: 'ASC' },
      skip,
      take,
    });

    return {
      customers,
      meta: {
        total,
        page: Math.max(Number(page) || 1, 1),
        limit: take,
      },
    };
  }

  async create(createCustomerDto: CreateCustomerDto) {
    const existingCustomer = await this.customerRepo.findOne({
      where: { email: createCustomerDto.email },
    });
    const existingAccount = await this.userAccountRepo.findOne({
      where: { email: createCustomerDto.email },
    });

    if (existingCustomer || existingAccount) {
      throw new ConflictException('A customer or account with this email already exists.');
    }

    const customer = this.customerRepo.create({
      firstName: createCustomerDto.firstName,
      lastName: createCustomerDto.lastName,
      email: createCustomerDto.email,
      phone: createCustomerDto.phone,
      address: createCustomerDto.address,
    });

    const savedCustomer = await this.customerRepo.save(customer);

    // Optionally create a linked UserAccount if password is provided during public registration
    if (createCustomerDto.password) {
      const passwordHash = await bcrypt.hash(createCustomerDto.password, 10);
      const userAccount = this.userAccountRepo.create({
        customerId: savedCustomer.customerId,
        driverId: null,
        email: savedCustomer.email,
        passwordHash,
        role: Role.Customer,
        isActive: true,
      });
      await this.userAccountRepo.save(userAccount);
    }

    return savedCustomer;
  }

  async update(
    id: number,
    updateCustomerDto: UpdateCustomerDto,
    currentUser: JwtUserPayload,
  ) {
    // Ownership enforcement: Customer can only update their own record; Admin can update any
    if (
      currentUser.role === Role.Customer &&
      currentUser.customerId !== id
    ) {
      throw new ForbiddenException(
        'Access denied. Customers may only update their own profile.',
      );
    }

    const customer = await this.customerRepo.findOne({
      where: { customerId: id },
    });

    if (!customer) {
      throw new NotFoundException(`Customer with ID ${id} not found.`);
    }

    if (updateCustomerDto.email && updateCustomerDto.email !== customer.email) {
      const duplicate = await this.customerRepo.findOne({
        where: { email: updateCustomerDto.email },
      });
      if (duplicate) {
        throw new ConflictException('Email is already in use by another customer.');
      }
    }

    Object.assign(customer, updateCustomerDto);
    const updated = await this.customerRepo.save(customer);

    // Keep UserAccount email synchronized if email changed
    if (updateCustomerDto.email) {
      await this.userAccountRepo.update(
        { customerId: id },
        { email: updateCustomerDto.email },
      );
    }

    return updated;
  }
}
