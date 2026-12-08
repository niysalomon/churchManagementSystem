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
  UseGuards,
} from '@nestjs/common';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/domain.enums';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import {
  CreateUpcomingEventDto,
  UpdateUpcomingEventDto,
  UpdateUpcomingEventPublishDto,
} from './dto/upcoming-event.dto';
import { UpcomingEventsService } from './upcoming-events.service';

@Controller('upcoming-events')
export class UpcomingEventsController {
  constructor(private readonly upcomingEventsService: UpcomingEventsService) {}

  @Public()
  @Get()
  findPublic() {
    return this.upcomingEventsService.findPublic();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('admin/all')
  findAllAdmin() {
    return this.upcomingEventsService.findAllAdmin();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.upcomingEventsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  create(
    @Body() dto: CreateUpcomingEventDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.upcomingEventsService.create(dto, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Put(':id')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateUpcomingEventDto,
  ) {
    return this.upcomingEventsService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id/publish')
  updatePublishStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateUpcomingEventPublishDto,
  ) {
    return this.upcomingEventsService.updatePublishStatus(id, dto.isPublished);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.upcomingEventsService.remove(id);
  }
}

