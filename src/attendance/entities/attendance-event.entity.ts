import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Christian } from '../../christians/entities/christian.entity';
import { AttendanceGroup } from './attendance-group.entity';
import { AttendanceRecord } from './attendance-record.entity';

@Entity('attendance_events')
@Index('IDX_attendance_events_group_date', ['groupId', 'eventDate'])
export class AttendanceEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'group_id', type: 'char', length: 36 })
  groupId: string;

  @ManyToOne(() => AttendanceGroup, (group) => group.events, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'group_id' })
  group: AttendanceGroup;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ name: 'event_type', type: 'varchar', length: 100, default: 'Practice' })
  eventType: string;

  @Column({ name: 'event_date', type: 'date' })
  eventDate: string;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'application_count', type: 'int', default: 0 })
  applicationCount: number;

  @Column({ name: 'last_marked_at', type: 'datetime', nullable: true })
  lastMarkedAt: Date | null;

  @Column({ name: 'created_by', type: 'char', length: 36, nullable: true })
  createdBy: string | null;

  @ManyToOne(() => Christian, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  creator: Christian | null;

  @OneToMany(() => AttendanceRecord, (record) => record.event)
  records: AttendanceRecord[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}

