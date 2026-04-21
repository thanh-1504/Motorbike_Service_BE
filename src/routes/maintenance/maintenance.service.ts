import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { VehicleType } from 'generated/prisma/enums';
import { GetMaintenancePlanQueryDto } from './dto/get-maintenance-plan-query.dto';
import { UpdateCurrentKmDto } from './dto/update-current-km.dto';
import { MaintenanceRepo } from './maintenance.repo';

// ─────────────────────────────────────────────────────────────────────────────
// Maintenance Rules
// Each rule defines a type of maintenance with km and day intervals.
// These can be migrated to SystemConfig (DB) in the future.
// ─────────────────────────────────────────────────────────────────────────────
interface MaintenanceRule {
  type: string;
  name: string;
  interval_km: number;
  interval_days: number;
  warning_km: number;  // Warn when within this many km of due
  warning_days: number; // Warn when within this many days of due
  service_keywords: string[]; // Match against service_name in repair history
}

const MAINTENANCE_RULES: MaintenanceRule[] = [
  {
    type: 'oil_change',
    name: 'Thay nhớt',
    interval_km: 2000,
    interval_days: 90,
    warning_km: 300,
    warning_days: 14,
    service_keywords: ['nhớt', 'nhot', 'dầu nhờn', 'oil'],
  },
  {
    type: 'periodic_maintenance',
    name: 'Bảo dưỡng định kỳ',
    interval_km: 5000,
    interval_days: 180,
    warning_km: 500,
    warning_days: 21,
    service_keywords: ['bảo dưỡng', 'bao duong', 'periodic', 'định kỳ'],
  },
  {
    type: 'air_filter',
    name: 'Thay lọc gió',
    interval_km: 10000,
    interval_days: 365,
    warning_km: 800,
    warning_days: 30,
    service_keywords: ['lọc gió', 'loc gio', 'air filter'],
  },
  {
    type: 'brake_pad',
    name: 'Thay má phanh',
    interval_km: 15000,
    interval_days: 548,
    warning_km: 1000,
    warning_days: 30,
    service_keywords: ['má phanh', 'ma phanh', 'brake', 'phanh'],
  },
  {
    type: 'spark_plug',
    name: 'Thay bugi',
    interval_km: 8000,
    interval_days: 365,
    warning_km: 600,
    warning_days: 21,
    service_keywords: ['bugi', 'spark plug'],
  },
  {
    type: 'transmission_oil',
    name: 'Thay dầu hộp số',
    interval_km: 10000,
    interval_days: 365,
    warning_km: 800,
    warning_days: 21,
    service_keywords: ['hộp số', 'hop so', 'transmission'],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Status thresholds
// ─────────────────────────────────────────────────────────────────────────────
type MaintenanceStatus = 'SAFE' | 'DUE_SOON' | 'OVERDUE';

function computeStatus(
  rule: MaintenanceRule,
  kmRemaining: number | null,
  daysRemaining: number | null,
): MaintenanceStatus {
  const kmOverdue = kmRemaining !== null && kmRemaining < 0;
  const daysOverdue = daysRemaining !== null && daysRemaining < 0;

  if (kmOverdue || daysOverdue) return 'OVERDUE';

  const kmDueSoon =
    kmRemaining !== null && kmRemaining <= rule.warning_km;
  const daysDueSoon =
    daysRemaining !== null && daysRemaining <= rule.warning_days;

  if (kmDueSoon || daysDueSoon) return 'DUE_SOON';

  return 'SAFE';
}

function extractPrice(
  prices: { vehicle_type: VehicleType; price: unknown }[],
  vehicleType: VehicleType,
): number | null {
  const match = prices.find((p) => p.vehicle_type === vehicleType);
  return match ? Number(match.price) : null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Service
// ─────────────────────────────────────────────────────────────────────────────
@Injectable()
export class MaintenanceService {
  constructor(private readonly maintenanceRepo: MaintenanceRepo) {}

  private ensureCustomerAccess(userType: string) {
    if (userType !== 'CUSTOMER') {
      throw new ForbiddenException(
        'Only customers can access maintenance plans',
      );
    }
  }

  async getMaintenancePlan(
    customer: { id: number; user_type: string },
    query: GetMaintenancePlanQueryDto,
  ) {
    this.ensureCustomerAccess(customer.user_type);

    const vehicles = await this.maintenanceRepo.findCustomerVehicles(
      customer.id,
      query.vehicle_id,
    );

    if (vehicles.length === 0) {
      return { data: [] };
    }

    const plans = await Promise.all(
      vehicles.map((vehicle) =>
        this.buildVehiclePlan(vehicle),
      ),
    );

    return { data: plans };
  }

  private async buildVehiclePlan(vehicle: {
    id: number;
    license_plate: string;
    brand: string;
    vehicle_type: VehicleType;
    current_km: number | null;
    model: string | null;
  }) {
    const now = new Date();
    const currentKm = vehicle.current_km ?? 0;

    const milestones = await Promise.all(
      MAINTENANCE_RULES.map(async (rule) => {
        // ── 1. Find last time this service was done on this vehicle ──
        const lastEvent =
          await this.maintenanceRepo.findLastServiceEventForVehicle(
            vehicle.id,
            rule.service_keywords,
          );

        const lastDoneKm = lastEvent?.repair_order?.km_at_service ?? null;
        const lastDoneAt = lastEvent?.repair_order?.created_at ?? null;

        // ── 2. Calculate next due ──
        const nextDueKm = lastDoneKm !== null
          ? lastDoneKm + rule.interval_km
          : null;

        const nextDueDate = lastDoneAt
          ? new Date(
              lastDoneAt.getTime() + rule.interval_days * 24 * 60 * 60 * 1000,
            )
          : null;

        // ── 3. Calculate remaining ──
        const kmRemaining = nextDueKm !== null
          ? nextDueKm - currentKm
          : null;

        const daysRemaining = nextDueDate
          ? Math.floor(
              (nextDueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
            )
          : null;

        // ── 4. Status ──
        const status = computeStatus(rule, kmRemaining, daysRemaining);

        // ── 5. Estimated cost from service prices ──
        const matchingServices =
          await this.maintenanceRepo.findServicesByKeywords(
            rule.service_keywords,
          );

        const estimatedCost = matchingServices.length > 0
          ? extractPrice(
              matchingServices[0].prices as {
                vehicle_type: VehicleType;
                price: unknown;
              }[],
              vehicle.vehicle_type,
            )
          : null;

        // ── 6. Matching combos ──
        const serviceIds = matchingServices.map((s) => s.id);
        const matchingCombos =
          await this.maintenanceRepo.findMatchingCombos(serviceIds);

        return {
          type: rule.type,
          name: rule.name,
          interval: {
            km: rule.interval_km,
            days: rule.interval_days,
          },
          last_done: lastDoneAt
            ? {
                km: lastDoneKm,
                date: lastDoneAt,
              }
            : null,
          next_due: {
            km: nextDueKm,
            date: nextDueDate,
          },
          km_remaining: kmRemaining,
          days_remaining: daysRemaining,
          status,
          estimated_cost: estimatedCost,
          matching_services: matchingServices.map((s) => ({
            id: s.id,
            name: s.service_name,
            price: extractPrice(
              s.prices as { vehicle_type: VehicleType; price: unknown }[],
              vehicle.vehicle_type,
            ),
          })),
          matching_combos: matchingCombos.map((c) => ({
            id: c.id,
            name: c.combo_name,
            price: Number(c.combo_price),
            services: c.combo_services.map((cs) => cs.service.service_name),
          })),
        };
      }),
    );

    return {
      vehicle: {
        id: vehicle.id,
        license_plate: vehicle.license_plate,
        brand: vehicle.brand,
        model: vehicle.model,
        vehicle_type: vehicle.vehicle_type,
        current_km: currentKm,
      },
      milestones,
      summary: {
        total: milestones.length,
        overdue: milestones.filter((m) => m.status === 'OVERDUE').length,
        due_soon: milestones.filter((m) => m.status === 'DUE_SOON').length,
        safe: milestones.filter((m) => m.status === 'SAFE').length,
      },
    };
  }

  async updateCurrentKm(
    customer: { id: number; user_type: string },
    dto: UpdateCurrentKmDto,
  ) {
    this.ensureCustomerAccess(customer.user_type);

    const vehicle = await this.maintenanceRepo.findVehicleByIdAndCustomer(
      dto.vehicle_id,
      customer.id,
    );

    if (!vehicle) {
      throw new NotFoundException(
        `Vehicle with id ${dto.vehicle_id} was not found`,
      );
    }

    if (vehicle.current_km !== null && dto.current_km < vehicle.current_km) {
      throw new ForbiddenException(
        `New km (${dto.current_km}) cannot be less than current km (${vehicle.current_km})`,
      );
    }

    const updated = await this.maintenanceRepo.updateVehicleKm(
      dto.vehicle_id,
      dto.current_km,
    );

    return {
      message: 'Vehicle km updated successfully',
      data: updated,
    };
  }
}
