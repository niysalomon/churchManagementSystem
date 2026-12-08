import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import {
  CreateUpcomingEventDto,
  UpdateUpcomingEventDto,
} from './dto/upcoming-event.dto';
import { UpcomingEvent } from './entities/upcoming-event.entity';

@Injectable()
export class UpcomingEventsService {
  constructor(
    @InjectRepository(UpcomingEvent)
    private readonly eventsRepo: Repository<UpcomingEvent>,
  ) {}

  private validateTimeRange(
    startTime?: string | null,
    endTime?: string | null,
  ) {
    if (
      startTime &&
      endTime &&
      /^\d{2}:\d{2}$/.test(startTime) &&
      /^\d{2}:\d{2}$/.test(endTime) &&
      startTime >= endTime
    ) {
      throw new BadRequestException(
        'Ending time must be later than starting time',
      );
    }
  }

  async create(dto: CreateUpcomingEventDto, adminId: string) {
    const startTime = dto.startTime?.trim() || null;
    const endTime = dto.endTime?.trim() || null;
    this.validateTimeRange(startTime, endTime);

    const event = this.eventsRepo.create({
      id: uuidv4(),
      title: dto.title.trim(),
      category: dto.category?.trim() || 'Parish Event',
      eventDate: dto.eventDate,
      startTime,
      endTime,
      venue: dto.venue.trim(),
      description: dto.description?.trim() || null,
      photoUrl: dto.photoUrl?.trim() || null,
      isPublished: dto.isPublished ?? true,
      createdBy: adminId,
    });

    return this.eventsRepo.save(event);
  }

  findPublic() {
    return this.eventsRepo.find({
      where: { isPublished: true },
      order: { eventDate: 'DESC', startTime: 'DESC', createdAt: 'DESC' },
    });
  }

  findAllAdmin() {
    return this.eventsRepo.find({
      order: { eventDate: 'DESC', startTime: 'DESC', createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const event = await this.eventsRepo.findOne({ where: { id } });
    if (!event) {
      throw new NotFoundException('Upcoming event not found');
    }
    return event;
  }

  async update(id: string, dto: UpdateUpcomingEventDto) {
    const event = await this.findOne(id);

    const nextStart =
      dto.startTime !== undefined
        ? dto.startTime?.trim() || null
        : event.startTime;
    const nextEnd =
      dto.endTime !== undefined ? dto.endTime?.trim() || null : event.endTime;

    this.validateTimeRange(nextStart, nextEnd);

    if (dto.title !== undefined) {
      event.title = dto.title.trim();
    }
    if (dto.category !== undefined) {
      event.category = dto.category?.trim() || 'Parish Event';
    }
    if (dto.eventDate !== undefined) {
      event.eventDate = dto.eventDate;
    }
    if (dto.startTime !== undefined) {
      event.startTime = nextStart;
    }
    if (dto.endTime !== undefined) {
      event.endTime = nextEnd;
    }
    if (dto.venue !== undefined) {
      event.venue = dto.venue.trim();
    }
    if (dto.description !== undefined) {
      event.description = dto.description?.trim() || null;
    }
    if (dto.photoUrl !== undefined) {
      event.photoUrl = dto.photoUrl?.trim() || null;
    }
    if (dto.isPublished !== undefined) {
      event.isPublished = dto.isPublished;
    }

    return this.eventsRepo.save(event);
  }

  async updatePublishStatus(id: string, isPublished: boolean) {
    const event = await this.findOne(id);
    event.isPublished = isPublished;
    return this.eventsRepo.save(event);
  }

  async remove(id: string) {
    const event = await this.findOne(id);
    await this.eventsRepo.remove(event);
    return { deleted: true, id };
  }
}

