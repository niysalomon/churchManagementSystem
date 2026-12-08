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
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { BookingStatus, UserRole } from '../common/enums/domain.enums';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import {
  CreateFacilityBookingDto,
  CreateFacilityDto,
  RejectBookingDto,
  UpdateFacilityDto,
} from './dto/facility.dto';
import { FacilitiesService } from './facilities.service';

@Controller('facilities')
export class FacilitiesController {
  constructor(private readonly facilitiesService: FacilitiesService) {}

  @Public()
  @Get()
  findPublicFacilities() {
    return this.facilitiesService.findPublicFacilities();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('admin/all')
  findAllAdminFacilities() {
    return this.facilitiesService.findAllAdminFacilities();
  }

  @UseGuards(JwtAuthGuard)
  @Get('bookings/me')
  findMyBookings(@CurrentUser() user: AuthenticatedUser) {
    return this.facilitiesService.findMyBookings(user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('bookings/all')
  findAllBookings(@Query('status') status?: BookingStatus) {
    return this.facilitiesService.findAllBookings(status);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/bookings')
  createBooking(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateFacilityBookingDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.facilitiesService.createBooking(id, user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('bookings/:bookingId/cancel')
  cancelMyBooking(
    @Param('bookingId', new ParseUUIDPipe()) bookingId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.facilitiesService.cancelMyBooking(bookingId, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch('bookings/:bookingId/approve')
  approveBooking(
    @Param('bookingId', new ParseUUIDPipe()) bookingId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.facilitiesService.approveBooking(bookingId, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch('bookings/:bookingId/reject')
  rejectBooking(
    @Param('bookingId', new ParseUUIDPipe()) bookingId: string,
    @Body() dto: RejectBookingDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.facilitiesService.rejectBooking(
      bookingId,
      user.id,
      dto.rejectionReason,
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  createFacility(
    @Body() dto: CreateFacilityDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.facilitiesService.createFacility(dto, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Put(':id')
  updateFacility(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateFacilityDto,
  ) {
    return this.facilitiesService.updateFacility(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  removeFacility(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.facilitiesService.removeFacility(id);
  }
}

