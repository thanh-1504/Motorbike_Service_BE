import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/shared/lib/prisma.service';
import { User } from '../auth/model/auth.model';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Injectable()
export class VehicleService {
  constructor(private readonly prismaService: PrismaService) {}

  private ensureCustomerAccess(user: Pick<User, 'id'> & { user_type: string }) {
    if (user.user_type !== 'CUSTOMER') {
      throw new ForbiddenException(
        'Only customers can manage personal vehicles',
      );
    }
  }

  private normalizeLicensePlate(licensePlate: string) {
    return licensePlate.trim().toUpperCase();
  }

  private async findVehicleById(id: number) {
    return this.prismaService.vehicle.findUnique({
      where: { id },
    });
  }

  private async findOwnedActiveVehicleOrThrow(id: number, customerId: number) {
    const vehicle = await this.findVehicleById(id);

    if (!vehicle || vehicle.deleted_at) {
      throw new NotFoundException(`Vehicle with id ${id} was not found`);
    }

    if (vehicle.customer_id !== customerId) {
      throw new ForbiddenException(
        'You do not have permission to access this vehicle',
      );
    }

    return vehicle;
  }

  async findAll(customer: Pick<User, 'id'> & { user_type: string }) {
    this.ensureCustomerAccess(customer);
    const vehicles = await this.prismaService.vehicle.findMany({
      where: {
        customer_id: customer.id,
        deleted_at: null,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    return {
      data: vehicles,
    };
  }

  async create(
    customer: Pick<User, 'id'> & { user_type: string },
    createVehicleDto: CreateVehicleDto,
  ) {
    this.ensureCustomerAccess(customer);
    const normalizedLicensePlate = this.normalizeLicensePlate(
      createVehicleDto.license_plate,
    );

    const existingVehicle = await this.prismaService.vehicle.findFirst({
      where: { license_plate: normalizedLicensePlate },
    });

    if (existingVehicle) {
      throw new ConflictException(
        `Vehicle with license plate ${normalizedLicensePlate} already exists`,
      );
    }

    const vehicle = await this.prismaService.vehicle.create({
      data: {
        license_plate: normalizedLicensePlate,
        brand: createVehicleDto.brand.trim(),
        vehicle_type: createVehicleDto.vehicle_type,
        model: createVehicleDto.model?.trim(),
        current_km: createVehicleDto.current_km,
        customer_id: customer.id,
      },
    });

    return {
      message: 'Vehicle created successfully',
      data: vehicle,
    };
  }

  async update(
    id: number,
    customer: Pick<User, 'id'> & { user_type: string },
    updateVehicleDto: UpdateVehicleDto,
  ) {
    this.ensureCustomerAccess(customer);
    await this.findOwnedActiveVehicleOrThrow(id, customer.id);

    if (updateVehicleDto.license_plate) {
      const normalizedLicensePlate = this.normalizeLicensePlate(
        updateVehicleDto.license_plate,
      );
      const duplicateVehicle = await this.prismaService.vehicle.findFirst({
        where: {
          license_plate: normalizedLicensePlate,
          NOT: { id },
        },
      });

      if (duplicateVehicle) {
        throw new ConflictException(
          `Vehicle with license plate ${normalizedLicensePlate} already exists`,
        );
      }
    }

    const vehicle = await this.prismaService.vehicle.update({
      where: { id },
      data: {
        ...(updateVehicleDto.license_plate !== undefined
          ? {
              license_plate: this.normalizeLicensePlate(
                updateVehicleDto.license_plate,
              ),
            }
          : {}),
        ...(updateVehicleDto.brand !== undefined
          ? { brand: updateVehicleDto.brand.trim() }
          : {}),
        ...(updateVehicleDto.vehicle_type !== undefined
          ? { vehicle_type: updateVehicleDto.vehicle_type }
          : {}),
        ...(updateVehicleDto.model !== undefined
          ? { model: updateVehicleDto.model.trim() }
          : {}),
        ...(updateVehicleDto.current_km !== undefined
          ? { current_km: updateVehicleDto.current_km }
          : {}),
      },
    });

    return {
      message: 'Vehicle updated successfully',
      data: vehicle,
    };
  }

  async remove(id: number, customer: Pick<User, 'id'> & { user_type: string }) {
    this.ensureCustomerAccess(customer);
    await this.findOwnedActiveVehicleOrThrow(id, customer.id);

    await this.prismaService.vehicle.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });

    return {
      message: 'Vehicle deleted successfully',
    };
  }
}
