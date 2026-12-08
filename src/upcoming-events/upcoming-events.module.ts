import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UpcomingEvent } from './entities/upcoming-event.entity';
import { UpcomingEventsController } from './upcoming-events.controller';
import { UpcomingEventsService } from './upcoming-events.service';

@Module({
  imports: [TypeOrmModule.forFeature([UpcomingEvent])],
  controllers: [UpcomingEventsController],
  providers: [UpcomingEventsService],
  exports: [UpcomingEventsService],
})
export class UpcomingEventsModule {}

