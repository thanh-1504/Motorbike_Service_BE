import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { RepairOrderStatus } from 'generated/prisma/enums';
import { CreateReviewDto } from './dto/create-review.dto';
import { GetRepairOrdersQueryDto } from './dto/get-repair-orders-query.dto';
import { RepairOrderRepo } from './repair-order.repo';

@Injectable()
export class RepairOrderService {
  constructor(private readonly repairOrderRepo: RepairOrderRepo) {}

  private ensureCustomerAccess(userType: string) {
    if (userType !== 'CUSTOMER') {
      throw new ForbiddenException('Only customers can access repair orders');
    }
  }

  async findAll(
    customer: { id: number; user_type: string },
    query: GetRepairOrdersQueryDto,
  ) {
    this.ensureCustomerAccess(customer.user_type);

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const [repairOrders, total] = await this.repairOrderRepo.findByCustomer(
      customer.id,
      query,
    );

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit) || 1,
      data: repairOrders,
    };
  }

  async findOne(repairOrderId: number, customer: { id: number; user_type: string }) {
    this.ensureCustomerAccess(customer.user_type);

    // First check if the repair order exists at all
    const exists = await this.repairOrderRepo.findById(repairOrderId);
    if (!exists || exists.deleted_at) {
      throw new NotFoundException(
        `Repair order with id ${repairOrderId} was not found`,
      );
    }

    // Then check ownership — return 403 instead of 404 for existing records
    if (exists.customer_id !== customer.id) {
      throw new ForbiddenException(
        'You do not have permission to access this repair order',
      );
    }

    const repairOrder = await this.repairOrderRepo.findByIdAndCustomer(
      repairOrderId,
      customer.id,
    );

    return { data: repairOrder };
  }

  async createReview(
    repairOrderId: number,
    customer: { id: number; user_type: string },
    dto: CreateReviewDto,
  ) {
    this.ensureCustomerAccess(customer.user_type);

    const repairOrder = await this.repairOrderRepo.findById(repairOrderId);
    if (!repairOrder || repairOrder.deleted_at) {
      throw new NotFoundException(
        `Repair order with id ${repairOrderId} was not found`,
      );
    }

    if (repairOrder.customer_id !== customer.id) {
      throw new ForbiddenException(
        'You do not have permission to review this repair order',
      );
    }

    const allowedStatuses: RepairOrderStatus[] = [
      RepairOrderStatus.COMPLETED,
      RepairOrderStatus.PAID,
    ];
    if (!allowedStatuses.includes(repairOrder.status)) {
      throw new BadRequestException(
        'Review can only be submitted for COMPLETED or PAID repair orders',
      );
    }

    const existingReview = await this.repairOrderRepo.findReviewByRepairOrderId(
      repairOrderId,
    );
    if (existingReview) {
      throw new UnprocessableEntityException(
        'A review for this repair order already exists',
      );
    }

    const review = await this.repairOrderRepo.createReview({
      repairOrderId,
      customerId: customer.id,
      dto,
    });

    return {
      message: 'Review submitted successfully',
      data: review,
    };
  }
}
