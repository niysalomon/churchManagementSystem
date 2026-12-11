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
import {
  PermissionRequestStatus,
  PermissionRequestType,
} from '../../common/enums/domain.enums';
import { AttendanceEvent } from './attendance-event.entity';
import { AttendanceGroup } from './attendance-group.entity';

@Entity('attendance_permission_requests')
@Index('IDX_att_perm_christian', ['christianId'])
@Index('IDX_att_perm_group_date', ['groupId', 'requestDate'])
@Index('IDX_att_perm_status', ['status'])
export class AttendancePermissionRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'christian_id', type: 'char', length: 36 })
  christianId: string;

  @ManyToOne(() => Christian, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'christian_id' })
  christian: Christian;

  @Column({ name: 'group_id', type: 'char', length: 36 })
  groupId: string;

  @ManyToOne(() => AttendanceGroup, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'group_id' })
  group: AttendanceGroup;

  @Column({ name: 'event_id', type: 'char', length: 36, nullable: true })
  eventId: string | null;

  @ManyToOne(() => AttendanceEvent, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'event_id' })
  event: AttendanceEvent | null;

  @Column({
    name: 'request_type',
    type: 'enum',
    enum: PermissionRequestType,
    default: PermissionRequestType.PERMISSION,
  })
  requestType: PermissionRequestType;

  @Column({ name: 'request_date', type: 'date' })
  requestDate: string;

  @Column({ name: 'expected_arrival_time', type: 'varchar', length: 20, nullable: true })
  expectedArrivalTime: string | null;

  @Column({ type: 'text' })
  reason: string;

  @Column({
    type: 'enum',
    enum: PermissionRequestStatus,
    default: PermissionRequestStatus.PENDING,
  })
  status: PermissionRequestStatus;

  @Column({ name: 'reviewed_by', type: 'char', length: 36, nullable: true })
  reviewedBy: string | null;

  @ManyToOne(() => Christian, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reviewed_by' })
  reviewer: Christian | null;

  @Column({ name: 'reviewed_at', type: 'datetime', nullable: true })
  reviewedAt: Date | null;

  @Column({ name: 'review_notes', type: 'varchar', length: 300, nullable: true })
  reviewNotes: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}

