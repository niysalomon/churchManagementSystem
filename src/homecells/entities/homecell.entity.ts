import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { HomecellStatus } from '../../common/enums/domain.enums';
import { Christian } from '../../christians/entities/christian.entity';

@Entity('homecells')
@Index('IDX_homecells_status', ['status'])
export class Homecell {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 255 })
  location: string;

  @Column({ name: 'leader_name', type: 'varchar', length: 120 })
  leaderName: string;

  @Column({ name: 'leader_phone', type: 'varchar', length: 30 })
  leaderPhone: string;

  @Column({
    type: 'enum',
    enum: HomecellStatus,
    default: HomecellStatus.ACTIVE,
  })
  status: HomecellStatus;

  @OneToMany(() => Christian, (christian) => christian.homecell)
  christians: Christian[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}

