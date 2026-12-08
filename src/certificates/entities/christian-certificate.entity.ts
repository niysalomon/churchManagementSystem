import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CertificateStatus } from '../../common/enums/domain.enums';
import { Christian } from '../../christians/entities/christian.entity';

@Entity('christian_certificates')
@Index('IDX_certificates_christian_id', ['christianId'])
@Index('IDX_certificates_status', ['certificateStatus'])
export class ChristianCertificate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'christian_id', type: 'char', length: 36 })
  christianId: string;

  @ManyToOne(() => Christian, (christian) => christian.certificates, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'christian_id' })
  christian: Christian;

  @Column({ name: 'certificate_number', type: 'varchar', length: 40, nullable: true, unique: true })
  certificateNumber: string | null;

  @Column({ name: 'issue_date', type: 'datetime', nullable: true })
  issueDate: Date | null;

  @Column({ name: 'download_expires_at', type: 'datetime', nullable: true })
  downloadExpiresAt: Date | null;

  @Column({ name: 'applied_at', type: 'datetime', nullable: true })
  appliedAt: Date | null;

  @Column({ name: 'rejection_reason', type: 'varchar', length: 255, nullable: true })
  rejectionReason: string | null;

  @Column({ name: 'issued_by', type: 'char', length: 36, nullable: true })
  issuedBy: string | null;

  @ManyToOne(() => Christian, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'issued_by' })
  issuer: Christian | null;

  @Column({
    name: 'certificate_status',
    type: 'enum',
    enum: CertificateStatus,
    default: CertificateStatus.ISSUED,
  })
  certificateStatus: CertificateStatus;

  @Column({ name: 'reissued_from_id', type: 'char', length: 36, nullable: true })
  reissuedFromId: string | null;

  @Column({ name: 'reissue_reason', type: 'varchar', length: 255, nullable: true })
  reissueReason: string | null;

  @Column({ name: 'reprint_count', type: 'int', default: 0 })
  reprintCount: number;

  @Column({ name: 'last_printed_at', type: 'datetime', nullable: true })
  lastPrintedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}

