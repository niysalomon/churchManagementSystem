import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Christian } from '../../christians/entities/christian.entity';
import { BookingStatus } from '../../common/enums/domain.enums';
import { ChurchFacility } from './church-facility.entity';

@Entity('facility_bookings')
@Index('IDX_facility_bookings_facility_date', ['facilityId', 'bookingDate'])
@Index('IDX_facility_bookings_status', ['status'])
@Index('IDX_facility_bookings_christian', ['christianId'])
export class FacilityBooking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'facility_id', type: 'char', length: 36 })
  facilityId: string;

  @ManyToOne(() => ChurchFacility, (facility) => facility.bookings, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'facility_id' })
  facility: ChurchFacility;

  @Column({ name: 'christian_id', type: 'char', length: 36 })
  christianId: string;

  @ManyToOne(() => Christian, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'christian_id' })
  christian: Christian;

  @Column({ name: 'booking_date', type: 'date' })
  bookingDate: string;

  @Column({ name: 'start_time', type: 'varchar', length: 20 })
  startTime: string;

  @Column({ name: 'end_time', type: 'varchar', length: 20 })
  endTime: string;

  @Column({ type: 'varchar', length: 255 })
  purpose: string;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
  })
  status: BookingStatus;

  @Column({
    name: 'rejection_reason',
    type: 'varchar',
    length: 300,
    nullable: true,
  })
  rejectionReason: string | null;

  @Column({ name: 'reviewed_by', type: 'char', length: 36, nullable: true })
  reviewedBy: string | null;

  @ManyToOne(() => Christian, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reviewed_by' })
  reviewer: Christian | null;

  @Column({ name: 'reviewed_at', type: 'datetime', nullable: true })
  reviewedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}

