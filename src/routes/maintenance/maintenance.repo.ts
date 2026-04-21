import { Injectable } from '@nestjs/common';
import { VehicleType } from 'generated/prisma/enums';
import { PrismaService } from 'src/shared/lib/prisma.service';

@Injectable()
export class MaintenanceRepo {
  constructor(private readonly prismaService: PrismaService) {}

  /**
   * Get all active vehicles for a customer, optionally filtered by vehicleId.
   * Includes prices for cost estimation and last repair order history.
   */
  findCustomerVehicles(customerId: number, vehicleId?: number) {
    return this.prismaService.vehicle.findMany({
      where: {
        customer_id: customerId,
        deleted_at: null,
        ...(vehicleId ? { id: vehicleId } : {}),
      },
      orderBy: { created_at: 'desc' },
    });
  }

  /**
   * For a given vehicle, find the last repair order where a service
   * matching any of the provided keywords was performed.
   * Returns km_at_service and created_at for interval calculation.
   */
  findLastServiceEventForVehicle(
    vehicleId: number,
    serviceKeywords: string[],
  ) {
    // Build OR conditions for keyword matching on service_name
    const keywordFilters = serviceKeywords.map((kw) => ({
      service: {
        service_name: { contains: kw, mode: 'insensitive' as const },
      },
    }));

    return this.prismaService.repairOrderService.findFirst({
      where: {
        repair_order: {
          vehicle_id: vehicleId,
          deleted_at: null,
        },
        OR: keywordFilters,
      },
      orderBy: {
        repair_order: { created_at: 'desc' },
      },
      include: {
        repair_order: {
          select: {
            id: true,
            km_at_service: true,
            created_at: true,
          },
        },
        service: {
          select: {
            id: true,
            service_name: true,
            prices: true,
          },
        },
      },
    });
  }

  /**
   * Find services matching keyword(s) for estimated cost lookup.
   */
  findServicesByKeywords(keywords: string[]) {
    return this.prismaService.service.findMany({
      where: {
        deleted_at: null,
        is_active: true,
        OR: keywords.map((kw) => ({
          service_name: { contains: kw, mode: 'insensitive' as const },
        })),
      },
      include: { prices: true },
      take: 5,
    });
  }

  /**
   * Find combos that contain at least one service matching the keywords.
   */
  findMatchingCombos(serviceIds: number[]) {
    if (serviceIds.length === 0) return Promise.resolve([]);

    return this.prismaService.combo.findMany({
      where: {
        is_active: true,
        deleted_at: null,
        combo_services: {
          some: { service_id: { in: serviceIds } },
        },
      },
      include: {
        combo_services: {
          include: { service: true },
        },
      },
      take: 3,
    });
  }

  /**
   * Update vehicle's current_km (ownership already validated in service).
   */
  updateVehicleKm(vehicleId: number, currentKm: number) {
    return this.prismaService.vehicle.update({
      where: { id: vehicleId },
      data: { current_km: currentKm },
    });
  }

  /**
   * Ownership check — find vehicle by id + customerId.
   */
  findVehicleByIdAndCustomer(vehicleId: number, customerId: number) {
    return this.prismaService.vehicle.findFirst({
      where: {
        id: vehicleId,
        customer_id: customerId,
        deleted_at: null,
      },
    });
  }
}
