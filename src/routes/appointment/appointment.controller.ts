import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { User } from 'src/shared/decorators/user.decorator';
import type { User as TUser } from '../auth/model/auth.model';
import { AppointmentService } from './appointment.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

@Controller('appointments')
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  @Get()
  findAll(@User() user: TUser & { user_type: string }) {
    return this.appointmentService.findAll({
      id: user.id,
      user_type: user.user_type,
    });
  }

  @Post()
  create(
    @User() user: TUser & { user_type: string },
    @Body() createAppointmentDto: CreateAppointmentDto,
  ) {
    return this.appointmentService.create(
      { id: user.id, user_type: user.user_type },
      createAppointmentDto,
    );
  }

  @Patch(':id/cancel')
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @User() user: TUser & { user_type: string },
  ) {
    return this.appointmentService.cancel(id, {
      id: user.id,
      user_type: user.user_type,
    });
  }

  @Patch(':id/reschedule')
  reschedule(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: import('./dto/reschedule-appointment.dto').RescheduleAppointmentDto,
    @User() user: TUser & { user_type: string },
  ) {
    return this.appointmentService.reschedule(
      id,
      { id: user.id, user_type: user.user_type },
      dto.newTime,
    );
  }
}
