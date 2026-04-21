import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AppointmentStatus } from 'generated/prisma/enums';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { User } from '../auth/model/auth.model';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

@Injectable()
export class AppointmentService {
  constructor(private readonly prismaService: PrismaService) {}

  private ensureCustomerAccess(user: Pick<User, 'id'> & { user_type: string }) {
    if (user.user_type !== 'CUSTOMER') {
      throw new ForbiddenException(
        'Only customers can manage personal vehicles',
      );
    }
  }

  private async findOwnedActiveAppointmentOrThrow(
    appointmentId: number,
    customerId: number,
  ) {
    const appointment = await this.prismaService.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment || appointment.deleted_at) {
      throw new NotFoundException(
        `Appointment with id ${appointmentId} was not found`,
      );
    }

    if (appointment.customer_id !== customerId) {
      throw new ForbiddenException(
        'You do not have permission to access this appointment',
      );
    }

    return appointment;
  }

  async findAll(customer: Pick<User, 'id'> & { user_type: string }) {
    this.ensureCustomerAccess(customer);
    const appointments = await this.prismaService.appointment.findMany({
      where: {
        customer_id: customer.id,
        deleted_at: null,
      },
      orderBy: {
        appointment_time: 'desc',
      },
    });

    return {
      data: appointments,
    };
  }

  async create(
    customer: Pick<User, 'id'> & { user_type: string },
    createAppointmentDto: CreateAppointmentDto,
  ) {
    this.ensureCustomerAccess(customer);
    if (createAppointmentDto.vehicle_id) {
      const vehicle = await this.prismaService.vehicle.findUnique({
        where: { id: createAppointmentDto.vehicle_id },
      });

      if (!vehicle || vehicle.deleted_at) {
        throw new NotFoundException(
          `Vehicle with id ${createAppointmentDto.vehicle_id} was not found`,
        );
      }

      if (vehicle.customer_id !== customer.id) {
        throw new ForbiddenException(
          'You do not have permission to use this vehicle',
        );
      }
    }

    if (createAppointmentDto.technician_id) {
      const technician = await this.prismaService.user.findUnique({
        where: { id: createAppointmentDto.technician_id },
      });

      if (!technician || technician.deleted_at) {
        throw new NotFoundException(
          `Technician with id ${createAppointmentDto.technician_id} was not found`,
        );
      }
    }

    const appointment = await this.prismaService.appointment.create({
      data: {
        appointment_time: createAppointmentDto.appointment_time,
        symptom_note: createAppointmentDto.symptom_note?.trim(),
        customer_id: customer.id,
        vehicle_id: createAppointmentDto.vehicle_id,
        technician_id: createAppointmentDto.technician_id,
      },
    });
    return {
      message: 'Appointment created successfully',
      data: appointment,
    };
  }

  async cancel(
    appointmentId: number,
    customer: Pick<User, 'id'> & { user_type: string },
  ) {
    this.ensureCustomerAccess(customer);

    const appointment = await this.findOwnedActiveAppointmentOrThrow(
      appointmentId,
      customer.id,
    );

    if (appointment.status !== AppointmentStatus.PENDING) {
      throw new BadRequestException(
        'Only pending appointments can be cancelled',
      );
    }

    const cancelledAppointment = await this.prismaService.appointment.update({
      where: { id: appointmentId },
      data: {
        status: AppointmentStatus.CANCELLED,
      },
    });

    return {
      message: 'Appointment cancelled successfully',
      data: cancelledAppointment,
    };
  }

  async reschedule(
    appointmentId: number,
    customer: Pick<User, 'id'> & { user_type: string },
    newTime: Date,
  ) {
    this.ensureCustomerAccess(customer);

    const appointment = await this.findOwnedActiveAppointmentOrThrow(
      appointmentId,
      customer.id,
    );

    if (appointment.status !== AppointmentStatus.PENDING) {
      throw new BadRequestException(
        'Chỉ có thể dời lịch với các cuộc hẹn đang chờ (PENDING)',
      );
    }

    if (newTime < new Date()) {
      throw new BadRequestException(
        'Thời gian mới không được nằm trong quá khứ',
      );
    }

    const updated = await this.prismaService.appointment.update({
      where: { id: appointmentId },
      data: { appointment_time: newTime },
    });

    return {
      message: 'Dời lịch thành công',
      data: updated,
    };
  }
}
