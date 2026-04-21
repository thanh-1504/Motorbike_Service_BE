import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { CreateWorkShiftDto } from './dto/create-work-shift.dto';
import { UpdateWorkShiftDto } from './dto/update-work-shift.dto';
import { UpsertSystemConfigDto } from './dto/upsert-system-config.dto';
import { SystemConfigService } from './system-config.service';

@Controller()
export class SystemConfigController {
  constructor(private readonly configService: SystemConfigService) {}

  // --- SystemConfig ---
  @Get('system-configs')
  findAllConfigs() {
    return this.configService.findAllConfigs();
  }

  @Get('system-configs/:key')
  findConfigByKey(@Param('key') key: string) {
    return this.configService.findConfigByKey(key);
  }

  @Put('system-configs/:key')
  upsertConfig(
    @Param('key') key: string,
    @Body() dto: UpsertSystemConfigDto,
  ) {
    return this.configService.upsertConfig(key, dto);
  }

  // --- WorkShiftCapacity ---
  @Get('work-shifts')
  findAllShifts() {
    return this.configService.findAllShifts();
  }

  @Post('work-shifts')
  createShift(@Body() dto: CreateWorkShiftDto) {
    return this.configService.createShift(dto);
  }

  @Patch('work-shifts/:id')
  updateShift(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateWorkShiftDto,
  ) {
    return this.configService.updateShift(id, dto);
  }

  @Delete('work-shifts/:id')
  deleteShift(@Param('id', ParseIntPipe) id: number) {
    return this.configService.deleteShift(id);
  }
}
