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
import { VisitStatus, VisitType } from '../../common/enums/domain.enums';
import { Christian } from './christian.entity';

@Entity('christian_visits')
@Index('IDX_visits_christian_id', ['christianId'])
@Index('IDX_visits_status', ['status'])
export class ChristianVisit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'christian_id', type: 'char', length: 36 })
  christianId: string;

  @ManyToOne(() => Christian, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'christian_id' })
  christian: Christian;

  @Column({ name: 'visit_date', type: 'datetime' })
  visitDate: Date;

  @Column({
    name: 'visit_type',
    type: 'enum',
    enum: VisitType,
    default: VisitType.HOME_VISIT,
  })
  visitType: VisitType;

  @Column({ name: 'assigned_visitor_name', type: 'varchar', length: 150 })
  assignedVisitorName: string;

  @Column({ name: 'assigned_visitor_phone', type: 'varchar', length: 30, nullable: true })
  assignedVisitorPhone: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  location: string | null;

  @Column({ type: 'text' })
  purpose: string;

  @Column({ name: 'outcome_notes', type: 'text', nullable: true })
  outcomeNotes: string | null;

  @Column({
    type: 'enum',
    enum: VisitStatus,
    default: VisitStatus.PLANNED,
  })
  status: VisitStatus;

  @Column({ name: 'created_by', type: 'char', length: 36, nullable: true })
  createdBy: string | null;

  @ManyToOne(() => Christian, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  creator: Christian | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}

