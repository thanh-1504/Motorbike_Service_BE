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
import { ComboService } from './combo.service';
import { CreateComboDto } from './dto/create-combo.dto';
import { GetCombosQueryDto } from './dto/get-combos-query.dto';
import { UpdateComboDto } from './dto/update-combo.dto';

@Controller('combo')
export class ComboController {
  constructor(private readonly comboService: ComboService) {}

  @Public()
  @Get()
  findAll(@Query() query: GetCombosQueryDto) {
    return this.comboService.findAll(query);
  }


  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.comboService.findOnePublic(id);
  }

  /**
   * POST /combo — Admin only
   */
  @Post()
  create(@Body() createComboDto: CreateComboDto) {
    return this.comboService.create(createComboDto);
  }

  /**
   * PATCH /combo/:id
   */
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateComboDto: UpdateComboDto,
  ) {
    return this.comboService.update(id, updateComboDto);
  }

  /**
   * DELETE /combo/:id — Soft delete
   */
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.comboService.remove(id);
  }
}
