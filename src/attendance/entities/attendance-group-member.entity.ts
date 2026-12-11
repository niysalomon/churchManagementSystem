import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Christian } from '../../christians/entities/christian.entity';
import { AttendanceGroup } from './attendance-group.entity';

@Entity('attendance_group_members')
@Unique('UQ_attendance_group_member', ['groupId', 'christianId'])
@Index('IDX_attendance_group_members_group', ['groupId'])
@Index('IDX_attendance_group_members_christian', ['christianId'])
export class AttendanceGroupMember {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'group_id', type: 'char', length: 36 })
  groupId: string;

  @ManyToOne(() => AttendanceGroup, (group) => group.members, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'group_id' })
  group: AttendanceGroup;

  @Column({ name: 'christian_id', type: 'char', length: 36 })
  christianId: string;

  @ManyToOne(() => Christian, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'christian_id' })
  christian: Christian;

  @Column({ name: 'added_by', type: 'char', length: 36, nullable: true })
  addedBy: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}

