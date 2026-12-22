import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Photo } from './entities/photo.entity';
import { ItRoleGuard } from './guards/it-role.guard';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';

@Module({
  imports: [TypeOrmModule.forFeature([Photo])],
  controllers: [MediaController],
  providers: [MediaService, ItRoleGuard],
  exports: [MediaService],
})
export class MediaModule {}

