import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HomecellsModule } from '../homecells/homecells.module';
import { ChristiansController } from './christians.controller';
import { ChristiansService } from './christians.service';
import { ChristianNote } from './entities/christian-note.entity';
import { ChristianVisit } from './entities/christian-visit.entity';
import { Christian } from './entities/christian.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Christian, ChristianNote, ChristianVisit]),
    HomecellsModule,
  ],
  controllers: [ChristiansController],
  providers: [ChristiansService],
  exports: [ChristiansService],
})
export class ChristiansModule {}

