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

@Entity('attendance_group_representers')
@Unique('UQ_attendance_group_representer', ['groupId', 'christianId'])
@Index('IDX_attendance_group_representers_group', ['groupId'])
@Index('IDX_attendance_group_representers_christian', ['christianId'])
export class AttendanceGroupRepresenter {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'group_id', type: 'char', length: 36 })
  groupId: string;

  @ManyToOne(() => AttendanceGroup, (group) => group.representers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'group_id' })
  group: AttendanceGroup;

  @Column({ name: 'christian_id', type: 'char', length: 36 })
  christianId: string;

  @ManyToOne(() => Christian, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'christian_id' })
  christian: Christian;

  @Column({ name: 'assigned_by', type: 'char', length: 36, nullable: true })
  assignedBy: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}

