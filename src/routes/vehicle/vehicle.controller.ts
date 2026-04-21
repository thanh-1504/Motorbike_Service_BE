import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { User } from 'src/shared/decorators/user.decorator';
import type { User as TUser } from '../auth/model/auth.model';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehicleService } from './vehicle.service';

@Controller('vehicles')
export class VehicleController {
  constructor(private readonly vehicleService: VehicleService) {}

  @Get()
  findAll(@User() user: TUser & { user_type: string }) {
    return this.vehicleService.findAll({
      id: user.id,
      user_type: user.user_type,
    });
  }

  @Post()
  create(
    @User() user: TUser & { user_type: string },
    @Body() createVehicleDto: CreateVehicleDto,
  ) {
    return this.vehicleService.create(
      { id: user.id, user_type: user.user_type },
      createVehicleDto,
    );
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @User() user: TUser & { user_type: string },
    @Body() updateVehicleDto: UpdateVehicleDto,
  ) {
    return this.vehicleService.update(
      id,
      { id: user.id, user_type: user.user_type },
      updateVehicleDto,
    );
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @User() user: TUser & { user_type: string },
  ) {
    return this.vehicleService.remove(id, {
      id: user.id,
      user_type: user.user_type,
    });
  }
}
