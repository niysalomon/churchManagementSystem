import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('church_settings')
export class ChurchSettings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'church_name', type: 'varchar', length: 200 })
  churchName: string;

  @Column({ name: 'church_logo_url', type: 'text', nullable: true })
  churchLogoUrl: string | null;

  @Column({ name: 'church_address', type: 'varchar', length: 300 })
  churchAddress: string;

  @Column({ name: 'church_contact_info', type: 'varchar', length: 300 })
  churchContactInfo: string;

  @Column({ name: 'authorized_leader_name', type: 'varchar', length: 150 })
  authorizedLeaderName: string;

  @Column({ name: 'authorized_leader_position', type: 'varchar', length: 150 })
  authorizedLeaderPosition: string;

  @Column({ name: 'certificate_footer_text', type: 'text', nullable: true })
  certificateFooterText: string | null;

  @Column({ name: 'require_registration_approval', type: 'boolean', default: true })
  requireRegistrationApproval: boolean;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}

