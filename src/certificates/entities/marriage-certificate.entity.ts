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

@Entity('marriage_certificates')
@Index('IDX_marriage_certs_christian_id', ['christianId'])
export class MarriageCertificate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'christian_id', type: 'char', length: 36 })
  christianId: string;

  @ManyToOne(() => Christian, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'christian_id' })
  christian: Christian;

  @Column({ name: 'certificate_number', type: 'varchar', length: 40, unique: true })
  certificateNumber: string;

  @Column({ name: 'spouse_full_name', type: 'varchar', length: 200 })
  spouseFullName: string;

  @Column({ name: 'spouse_phone', type: 'varchar', length: 30, nullable: true })
  spousePhone: string | null;

  @Column({ name: 'marriage_date', type: 'date' })
  marriageDate: string;

  @Column({ name: 'marriage_place', type: 'varchar', length: 255 })
  marriagePlace: string;

  @Column({ name: 'officiating_minister', type: 'varchar', length: 150 })
  officiatingMinister: string;

  @Column({ name: 'witness_one_name', type: 'varchar', length: 150 })
  witnessOneName: string;

  @Column({ name: 'witness_two_name', type: 'varchar', length: 150 })
  witnessTwoName: string;

  @Column({ name: 'issue_date', type: 'datetime' })
  issueDate: Date;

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

