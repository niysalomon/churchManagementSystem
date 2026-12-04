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
import { NoteCategory } from '../../common/enums/domain.enums';
import { Christian } from './christian.entity';

@Entity('christian_notes')
@Index('IDX_notes_christian_id', ['christianId'])
export class ChristianNote {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'christian_id', type: 'char', length: 36 })
  christianId: string;

  @ManyToOne(() => Christian, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'christian_id' })
  christian: Christian;

  @Column({ type: 'varchar', length: 180 })
  title: string;

  @Column({
    type: 'enum',
    enum: NoteCategory,
    default: NoteCategory.PASTORAL,
  })
  category: NoteCategory;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'created_by', type: 'char', length: 36, nullable: true })
  createdBy: string | null;

  @ManyToOne(() => Christian, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  author: Christian | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}

