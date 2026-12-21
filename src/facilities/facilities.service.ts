import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { BookingStatus } from '../common/enums/domain.enums';
import {
  CreateFacilityBookingDto,
  CreateFacilityDto,
  UpdateFacilityDto,
} from './dto/facility.dto';
import { ChurchFacility } from './entities/church-facility.entity';
import { FacilityBooking } from './entities/facility-booking.entity';

@Injectable()
export class FacilitiesService {
  constructor(
    @InjectRepository(ChurchFacility)
    private readonly facilitiesRepo: Repository<ChurchFacility>,
    @InjectRepository(FacilityBooking)
    private readonly bookingsRepo: Repository<FacilityBooking>,
  ) {}

  private validateTimeRange(startTime: string, endTime: string) {
    if (startTime >= endTime) {
      throw new BadRequestException(
        'Ending time must be later than starting time',
      );
    }
  }

  private async ensureNoApprovedConflict(
    facilityId: string,
    bookingDate: string,
    startTime: string,
    endTime: string,
    excludeBookingId?: string,
  ) {
    const approvedSameDay = await this.bookingsRepo.find({
      where: {
        facilityId,
        bookingDate,
        status: BookingStatus.APPROVED,
      },
    });

    const conflict = approvedSameDay.find(
      (b) =>
        b.id !== excludeBookingId &&
        startTime < b.endTime &&
        endTime > b.startTime,
    );

    if (conflict) {
      throw new ConflictException(
        `This facility is already booked and approved on ${bookingDate} from ${conflict.startTime} to ${conflict.endTime}.`,
      );
    }
  }

  async findPublicFacilities() {
    const facilities = await this.facilitiesRepo.find({
      where: { isAvailable: true },
      order: { name: 'ASC' },
    });

    if (facilities.length === 0) return [];

    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const approvedBookings = await this.bookingsRepo
      .createQueryBuilder('b')
      .select([
        'b.id',
        'b.facilityId',
        'b.bookingDate',
        'b.startTime',
        'b.endTime',
        'b.purpose',
      ])
      .where('b.status = :status', { status: BookingStatus.APPROVED })
      .andWhere('b.bookingDate >= :today', { today })
      .orderBy('b.bookingDate', 'ASC')
      .addOrderBy('b.startTime', 'ASC')
      .getMany();

    const slotsByFacility = new Map<
      string,
      Array<{
        id: string;
        bookingDate: string;
        startTime: string;
        endTime: string;
        bookedBy: string;
      }>
    >();

    for (const b of approvedBookings) {
      const bDate = String(b.bookingDate).slice(0, 10);
      if (bDate === today && b.endTime <= currentTime) {
        continue;
      }
      const list = slotsByFacility.get(b.facilityId) || [];
      list.push({
        id: b.id,
        bookingDate: bDate,
        startTime: b.startTime,
        endTime: b.endTime,
        bookedBy: b.purpose,
      });
      slotsByFacility.set(b.facilityId, list);
    }

    return facilities.map((fac) => ({
      ...fac,
      bookedSlots: slotsByFacility.get(fac.id) || [],
    }));
  }

  findAllAdminFacilities() {
    return this.facilitiesRepo.find({
      order: { createdAt: 'DESC', name: 'ASC' },
    });
  }

  async findOneFacility(id: string) {
    const facility = await this.facilitiesRepo.findOne({ where: { id } });
    if (!facility) {
      throw new NotFoundException('Church facility not found');
    }
    return facility;
  }

  async createFacility(dto: CreateFacilityDto, adminId: string) {
    const facility = this.facilitiesRepo.create({
      id: uuidv4(),
      name: dto.name.trim(),
      capacity: dto.capacity ?? null,
      location: dto.location?.trim() || null,
      description: dto.description?.trim() || null,
      photoUrl: dto.photoUrl?.trim() || null,
      isAvailable: dto.isAvailable ?? true,
      createdBy: adminId,
    });
    return this.facilitiesRepo.save(facility);
  }

  async updateFacility(id: string, dto: UpdateFacilityDto) {
    const facility = await this.findOneFacility(id);

    if (dto.name !== undefined) facility.name = dto.name.trim();
    if (dto.capacity !== undefined) facility.capacity = dto.capacity ?? null;
    if (dto.location !== undefined) {
      facility.location = dto.location?.trim() || null;
    }
    if (dto.description !== undefined) {
      facility.description = dto.description?.trim() || null;
    }
    if (dto.photoUrl !== undefined) {
      facility.photoUrl = dto.photoUrl?.trim() || null;
    }
    if (dto.isAvailable !== undefined) facility.isAvailable = dto.isAvailable;

    return this.facilitiesRepo.save(facility);
  }

  async removeFacility(id: string) {
    const facility = await this.findOneFacility(id);
    await this.facilitiesRepo.remove(facility);
    return { deleted: true, id };
  }

  async createBooking(
    facilityId: string,
    christianId: string,
    dto: CreateFacilityBookingDto,
  ) {
    const facility = await this.findOneFacility(facilityId);
    if (!facility.isAvailable) {
      throw new BadRequestException(
        'This facility is currently unavailable for reservation.',
      );
    }

    const startTime = dto.startTime.trim();
    const endTime = dto.endTime.trim();
    this.validateTimeRange(startTime, endTime);

    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const dateStr = String(dto.bookingDate).slice(0, 10);
    if (dateStr < today) {
      throw new BadRequestException('Booking date cannot be in the past');
    }
    if (dateStr === today && startTime < currentTime) {
      throw new BadRequestException('Booking start time cannot be in the past');
    }

    await this.ensureNoApprovedConflict(
      facilityId,
      dateStr,
      startTime,
      endTime,
    );

    const booking = this.bookingsRepo.create({
      id: uuidv4(),
      facilityId,
      christianId,
      bookingDate: dateStr,
      startTime,
      endTime,
      purpose: dto.purpose.trim(),
      notes: dto.notes?.trim() || null,
      status: BookingStatus.PENDING,
    });

    const saved = await this.bookingsRepo.save(booking);
    return this.bookingsRepo.findOne({
      where: { id: saved.id },
      relations: ['facility'],
    });
  }

  findMyBookings(christianId: string) {
    return this.bookingsRepo.find({
      where: { christianId },
      relations: ['facility'],
      order: { bookingDate: 'DESC', createdAt: 'DESC' },
    });
  }

  findAllBookings(status?: BookingStatus) {
    return this.bookingsRepo.find({
      where: status ? { status } : undefined,
      relations: ['facility', 'christian'],
      order: { createdAt: 'DESC' },
    });
  }

  async approveBooking(bookingId: string, adminId: string) {
    const booking = await this.bookingsRepo.findOne({
      where: { id: bookingId },
      relations: ['facility', 'christian'],
    });
    if (!booking) {
      throw new NotFoundException('Booking request not found');
    }
    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException(
        'Only pending booking requests can be approved',
      );
    }

    await this.ensureNoApprovedConflict(
      booking.facilityId,
      String(booking.bookingDate).slice(0, 10),
      booking.startTime,
      booking.endTime,
      booking.id,
    );

    booking.status = BookingStatus.APPROVED;
    booking.rejectionReason = null;
    booking.reviewedBy = adminId;
    booking.reviewedAt = new Date();

    return this.bookingsRepo.save(booking);
  }

  async rejectBooking(
    bookingId: string,
    adminId: string,
    rejectionReason?: string | null,
  ) {
    const booking = await this.bookingsRepo.findOne({
      where: { id: bookingId },
      relations: ['facility', 'christian'],
    });
    if (!booking) {
      throw new NotFoundException('Booking request not found');
    }
    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException(
        'Only pending booking requests can be rejected',
      );
    }

    booking.status = BookingStatus.REJECTED;
    booking.rejectionReason = rejectionReason?.trim() || null;
    booking.reviewedBy = adminId;
    booking.reviewedAt = new Date();

    return this.bookingsRepo.save(booking);
  }

  async cancelMyBooking(bookingId: string, christianId: string) {
    const booking = await this.bookingsRepo.findOne({
      where: { id: bookingId },
      relations: ['facility'],
    });
    if (!booking) {
      throw new NotFoundException('Booking request not found');
    }
    if (booking.christianId !== christianId) {
      throw new ForbiddenException('You can only cancel your own booking');
    }
    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException(
        'Only pending booking requests can be cancelled',
      );
    }

    booking.status = BookingStatus.CANCELLED;
    return this.bookingsRepo.save(booking);
  }
}

