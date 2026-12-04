import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { RecommendationStatus } from '../../common/enums/domain.enums';
import { Christian } from '../../christians/entities/christian.entity';

@Entity('christian_recommendations')
@Index('IDX_recommendations_christian_id', ['christianId'])
export class ChristianRecommendation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'christian_id', type: 'char', length: 36 })
  christianId: string;

  @ManyToOne(() => Christian, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'christian_id' })
  christian: Christian;

  @Column({ name: 'recommendation_number', type: 'varchar', length: 40, unique: true })
  recommendationNumber: string;

  @Column({ type: 'varchar', length: 200 })
  purpose: string;

  @Column({ name: 'recipient_name', type: 'varchar', length: 200 })
  recipientName: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'issue_date', type: 'datetime' })
  issueDate: Date;

  @Column({ name: 'valid_until', type: 'datetime', nullable: true })
  validUntil: Date | null;

  @Column({ name: 'issued_by', type: 'char', length: 36, nullable: true })
  issuedBy: string | null;

  @ManyToOne(() => Christian, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'issued_by' })
  issuer: Christian | null;

  @Column({
    type: 'enum',
    enum: RecommendationStatus,
    default: RecommendationStatus.ISSUED,
  })
  status: RecommendationStatus;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}

