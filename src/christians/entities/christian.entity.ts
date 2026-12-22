import { Exclude } from 'class-transformer';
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
import {
  ChurchGroup,
  Gender,
  ProfileStatus,
  TimeHereOption,
  UserRole,
} from '../../common/enums/domain.enums';
import { Homecell } from '../../homecells/entities/homecell.entity';
import { ChristianCertificate } from '../../certificates/entities/christian-certificate.entity';

@Entity('christians')
@Index('IDX_christians_status_deleted', ['profileStatus', 'isDeleted'])
@Index('IDX_christians_homecell_id', ['homecellId'])
@Index('IDX_christians_created_at', ['createdAt'])
export class Christian {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'registration_number', type: 'varchar', length: 40, unique: true })
  registrationNumber: string;

  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  firstName: string;

  @Column({ name: 'last_name', type: 'varchar', length: 100 })
  lastName: string;

  @Column({ name: 'phone_number', type: 'varchar', length: 30, unique: true })
  phoneNumber: string;

  @Column({ type: 'varchar', length: 180, nullable: true, unique: true })
  email: string | null;

  @Column({
    name: 'time_you_have_been_here',
    type: 'enum',
    enum: TimeHereOption,
    default: TimeHereOption.LESS_THAN_1_MONTH,
  })
  timeYouHaveBeenHere: TimeHereOption;

  @Column({
    type: 'enum',
    enum: Gender,
  })
  gender: Gender;

  @Column({ name: 'homecell_id', type: 'char', length: 36, nullable: true })
  homecellId: string | null;

  @Column({ name: 'profile_picture_url', type: 'longtext', nullable: true })
  profilePictureUrl: string | null;

  @Column({ name: 'is_baptized', type: 'boolean', default: false })
  isBaptized: boolean;

  @Column({ name: 'baptism_date', type: 'date', nullable: true })
  baptismDate: string | null;

  @Column({ name: 'baptized_by', type: 'varchar', length: 150, nullable: true })
  baptizedBy: string | null;

  @Column({ name: 'baptism_godparent_1', type: 'varchar', length: 150, nullable: true })
  baptismGodparent1: string | null;

  @Column({ name: 'baptism_godparent_2', type: 'varchar', length: 150, nullable: true })
  baptismGodparent2: string | null;

  @Column({ name: 'baptism_godparent_3', type: 'varchar', length: 150, nullable: true })
  baptismGodparent3: string | null;

  @Column({ name: 'is_confirmed', type: 'boolean', default: false })
  isConfirmed: boolean;

  @Column({ name: 'confirmation_date', type: 'date', nullable: true })
  confirmationDate: string | null;

  @Column({ name: 'confirmed_by', type: 'varchar', length: 150, nullable: true })
  confirmedBy: string | null;

  @Column({ name: 'confirmation_godparent_1', type: 'varchar', length: 150, nullable: true })
  confirmationGodparent1: string | null;

  @Column({ name: 'confirmation_godparent_2', type: 'varchar', length: 150, nullable: true })
  confirmationGodparent2: string | null;

  @Column({ name: 'confirmation_godparent_3', type: 'varchar', length: 150, nullable: true })
  confirmationGodparent3: string | null;

  @Column({ name: 'has_group', type: 'boolean', default: false })
  hasGroup: boolean;

  @Column({
    name: 'church_group',
    type: 'enum',
    enum: ChurchGroup,
    nullable: true,
  })
  churchGroup: ChurchGroup | null;

  @Column({ name: 'other_group_name', type: 'varchar', length: 150, nullable: true })
  otherGroupName: string | null;

  @ManyToOne(() => Homecell, (homecell) => homecell.christians, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'homecell_id' })
  homecell: Homecell | null;

  @Exclude()
  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.CHRISTIAN,
  })
  role: UserRole;

  @Column({ name: 'other_role', type: 'varchar', length: 100, nullable: true })
  otherRole: string | null;

  @Column({
    name: 'profile_status',
    type: 'enum',
    enum: ProfileStatus,
    default: ProfileStatus.PENDING,
  })
  profileStatus: ProfileStatus;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;

  @Column({ name: 'created_by', type: 'char', length: 36, nullable: true })
  createdBy: string | null;

  @Exclude()
  @Column({ name: 'reset_token_hash', type: 'varchar', length: 255, nullable: true })
  resetTokenHash: string | null;

  @Exclude()
  @Column({ name: 'reset_token_expires_at', type: 'datetime', nullable: true })
  resetTokenExpiresAt: Date | null;

  @OneToMany(() => ChristianCertificate, (cert) => cert.christian)
  certificates: ChristianCertificate[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}

