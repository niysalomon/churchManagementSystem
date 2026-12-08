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

@Entity('upcoming_events')
@Index('IDX_upcoming_events_date', ['eventDate'])
@Index('IDX_upcoming_events_published', ['isPublished'])
export class UpcomingEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'varchar', length: 100, default: 'Parish Event' })
  category: string;

  @Column({ name: 'event_date', type: 'date' })
  eventDate: string;

  @Column({ name: 'start_time', type: 'varchar', length: 20, nullable: true })
  startTime: string | null;

  @Column({ name: 'end_time', type: 'varchar', length: 20, nullable: true })
  endTime: string | null;

  @Column({ type: 'varchar', length: 255 })
  venue: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'photo_url', type: 'longtext', nullable: true })
  photoUrl: string | null;

  @Column({ name: 'is_published', type: 'boolean', default: true })
  isPublished: boolean;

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

