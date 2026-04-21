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
import { Public } from 'src/shared/decorators/public.decorator';
import { CreateStaticPageDto } from './dto/create-static-page.dto';
import { UpdateStaticPageDto } from './dto/update-static-page.dto';
import { StaticPageService } from './static-page.service';

@Controller('pages')
export class StaticPageController {
  constructor(private readonly staticPageService: StaticPageService) {}

  // ── Public ────────────────────────────────────────────────────────────────

  /**
   * GET /pages/:slug — Public endpoint for frontend page rendering.
   * Examples: /pages/gioi-thieu, /pages/chinh-sach-bao-hanh
   */
  @Public()
  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.staticPageService.findBySlug(slug);
  }

  // ── Admin ─────────────────────────────────────────────────────────────────

  /** GET /pages — Admin list (summary, no content) */
  @Get()
  findAll() {
    return this.staticPageService.findAll();
  }

  /** GET /pages/admin/:id — Admin get by id (full content) */
  @Get('admin/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.staticPageService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateStaticPageDto) {
    return this.staticPageService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStaticPageDto,
  ) {
    return this.staticPageService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.staticPageService.remove(id);
  }
}
