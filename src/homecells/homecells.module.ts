import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Homecell } from './entities/homecell.entity';
import { HomecellsController } from './homecells.controller';
import { HomecellsService } from './homecells.service';

@Module({
  imports: [TypeOrmModule.forFeature([Homecell])],
  controllers: [HomecellsController],
  providers: [HomecellsService],
  exports: [HomecellsService],
})
export class HomecellsModule {}

