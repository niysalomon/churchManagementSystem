import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/domain.enums';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateHomecellDto } from './dto/create-homecell.dto';
import { QueryHomecellsDto } from './dto/query-homecells.dto';
import { UpdateHomecellStatusDto } from './dto/update-homecell-status.dto';
import { UpdateHomecellDto } from './dto/update-homecell.dto';
import { HomecellsService } from './homecells.service';

@Controller('homecells')
@UseGuards(JwtAuthGuard, RolesGuard)
export class HomecellsController {
  constructor(private readonly homecellsService: HomecellsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateHomecellDto) {
    return this.homecellsService.create(dto);
  }

  @Public()
  @Get()
  findAll(@Query() query: QueryHomecellsDto) {
    return this.homecellsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.homecellsService.findOne(id);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHomecellDto,
  ) {
    return this.homecellsService.update(id, dto);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHomecellStatusDto,
  ) {
    return this.homecellsService.updateStatus(id, dto.status);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.homecellsService.remove(id);
  }
}

