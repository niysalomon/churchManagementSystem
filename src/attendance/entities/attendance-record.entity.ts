import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Christian } from '../../christians/entities/christian.entity';
import { AttendanceEvent } from './attendance-event.entity';

@Entity('attendance_records')
@Unique('UQ_attendance_event_christian_date', [
  'eventId',
  'christianId',
  'attendanceDate',
])
@Index('IDX_attendance_records_event', ['eventId'])
@Index('IDX_attendance_records_event_date', ['eventId', 'attendanceDate'])
@Index('IDX_attendance_records_christian', ['christianId'])
export class AttendanceRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'event_id', type: 'char', length: 36 })
  eventId: string;

  @ManyToOne(() => AttendanceEvent, (event) => event.records, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'event_id' })
  event: AttendanceEvent;

  @Column({ name: 'christian_id', type: 'char', length: 36 })
  christianId: string;

  @Column({ name: 'attendance_date', type: 'date' })
  attendanceDate: string;

  @ManyToOne(() => Christian, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'christian_id' })
  christian: Christian;

  @Column({ name: 'is_present', type: 'boolean', default: false })
  isPresent: boolean;

  @Column({ name: 'present_count', type: 'int', default: 0 })
  presentCount: number;

  @Column({ name: 'applied_count', type: 'int', default: 0 })
  appliedCount: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  remarks: string | null;

  @Column({ name: 'marked_by', type: 'char', length: 36, nullable: true })
  markedBy: string | null;

  @Column({ name: 'marked_at', type: 'datetime' })
  markedAt: Date;
}

