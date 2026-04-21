import { Body, Controller, Get, Patch, Query } from '@nestjs/common';
import { User } from 'src/shared/decorators/user.decorator';
import { GetMaintenancePlanQueryDto } from './dto/get-maintenance-plan-query.dto';
import { UpdateCurrentKmDto } from './dto/update-current-km.dto';
import { MaintenanceService } from './maintenance.service';

@Controller('maintenance')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  /**
   * GET /maintenance/plan
   * Returns maintenance milestones for all customer vehicles (or one if vehicle_id provided).
   * Protected by global JwtAuthGuard — customer check inside service.
   */
  @Get('plan')
  getMaintenancePlan(
    @User() user: { id: number; user_type: string },
    @Query() query: GetMaintenancePlanQueryDto,
  ) {
    return this.maintenanceService.getMaintenancePlan(user, query);
  }

  /**
   * PATCH /maintenance/current-km
   * Lets a customer update their vehicle's odometer reading.
   */
  @Patch('current-km')
  updateCurrentKm(
    @User() user: { id: number; user_type: string },
    @Body() dto: UpdateCurrentKmDto,
  ) {
    return this.maintenanceService.updateCurrentKm(user, dto);
  }
}
