import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Public } from 'src/shared/decorators/public.decorator';
import { User } from 'src/shared/decorators/user.decorator';
import { AddStockDto } from './dto/add-stock.dto';
import { CreateSparePartDto } from './dto/create-spare-part.dto';
import { GetSparePartsQueryDto } from './dto/get-spare-parts-query.dto';
import { UpdateSparePartDto } from './dto/update-spare-part.dto';
import { SparePartService } from './spare-part.service';

@Controller('spare-part')
export class SparePartController {
  constructor(private readonly sparePartService: SparePartService) {}

  @Public()
  @Get()
  findAll(@Query() query: GetSparePartsQueryDto) {
    return this.sparePartService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.sparePartService.findOne(id);
  }

  @Post()
  create(@Body() createSparePartDto: CreateSparePartDto) {
    return this.sparePartService.create(createSparePartDto);
  }

  @Post(':id/stock')
  addStock(
    @Param('id', ParseIntPipe) id: number,
    @Body() addStockDto: AddStockDto,
    @User() user: { id: number },
  ) {
    return this.sparePartService.addStock(id, addStockDto, user.id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSparePartDto: UpdateSparePartDto,
  ) {
    return this.sparePartService.update(id, updateSparePartDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.sparePartService.remove(id);
  }
}
