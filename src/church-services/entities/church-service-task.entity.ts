import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Christian } from '../../christians/entities/christian.entity';
import { ChurchService } from './church-service.entity';

@Entity('church_service_tasks')
@Index('IDX_service_tasks_service_id', ['serviceId'])
export class ChurchServiceTask {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'service_id', type: 'char', length: 36 })
  serviceId: string;

  @ManyToOne(() => ChurchService, (service) => service.tasks, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'service_id' })
  service: ChurchService;

  @Column({ name: 'task_name', type: 'varchar', length: 200 })
  taskName: string;

  @Column({ name: 'assigned_to', type: 'varchar', length: 150 })
  assignedTo: string;

  @Column({ name: 'assigned_christian_id', type: 'char', length: 36, nullable: true })
  assignedChristianId: string | null;

  @ManyToOne(() => Christian, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigned_christian_id' })
  assignedChristian: Christian | null;

  @Column({ name: 'start_time', type: 'varchar', length: 10, nullable: true })
  startTime: string | null;

  @Column({ name: 'end_time', type: 'varchar', length: 10, nullable: true })
  endTime: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  notes: string | null;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;
}

