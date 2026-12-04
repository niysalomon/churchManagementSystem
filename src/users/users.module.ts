import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Christian } from '../christians/entities/christian.entity';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([Christian])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

