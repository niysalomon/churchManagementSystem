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
import { ServiceStatus } from '../../common/enums/domain.enums';
import { ChurchServiceTask } from './church-service-task.entity';

@Entity('church_services')
@Index('IDX_church_services_date', ['serviceDate'])
@Index('IDX_church_services_status', ['status'])
export class ChurchService {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ name: 'service_date', type: 'date' })
  serviceDate: string;

  @Column({ name: 'start_time', type: 'varchar', length: 10 })
  startTime: string;

  @Column({ name: 'end_time', type: 'varchar', length: 10 })
  endTime: string;

  @Column({ type: 'varchar', length: 255 })
  location: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({
    type: 'enum',
    enum: ServiceStatus,
    default: ServiceStatus.SCHEDULED,
  })
  status: ServiceStatus;

  @Column({ name: 'created_by', type: 'char', length: 36, nullable: true })
  createdBy: string | null;

  @ManyToOne(() => Christian, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  creator: Christian | null;

  @OneToMany(() => ChurchServiceTask, (task) => task.service, {
    eager: true,
  })
  tasks: ChurchServiceTask[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}

