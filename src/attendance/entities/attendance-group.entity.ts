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
import { AttendanceEvent } from './attendance-event.entity';
import { AttendanceGroupMember } from './attendance-group-member.entity';
import { AttendanceGroupRepresenter } from './attendance-group-representer.entity';

@Entity('attendance_groups')
@Index('IDX_attendance_groups_representer', ['representerId'])
@Index('IDX_attendance_groups_active', ['isActive'])
export class AttendanceGroup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 180 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'representer_id', type: 'char', length: 36, nullable: true })
  representerId: string | null;

  @ManyToOne(() => Christian, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'representer_id' })
  representer: Christian | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'created_by', type: 'char', length: 36, nullable: true })
  createdBy: string | null;

  @ManyToOne(() => Christian, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  creator: Christian | null;

  @OneToMany(() => AttendanceGroupRepresenter, (rep) => rep.group)
  representers: AttendanceGroupRepresenter[];

  @OneToMany(() => AttendanceGroupMember, (member) => member.group)
  members: AttendanceGroupMember[];

  @OneToMany(() => AttendanceEvent, (event) => event.group)
  events: AttendanceEvent[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}

