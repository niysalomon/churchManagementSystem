import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAttendanceFeature1735000010000
  implements MigrationInterface
{
  name = 'CreateAttendanceFeature1735000010000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`attendance_groups\` (
        \`id\` char(36) NOT NULL,
        \`name\` varchar(180) NOT NULL,
        \`description\` text NULL,
        \`representer_id\` char(36) NULL,
        \`is_active\` tinyint(1) NOT NULL DEFAULT 1,
        \`created_by\` char(36) NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_attendance_groups_representer\` (\`representer_id\`),
        INDEX \`IDX_attendance_groups_active\` (\`is_active\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_attendance_groups_representer\` FOREIGN KEY (\`representer_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION,
        CONSTRAINT \`FK_attendance_groups_created_by\` FOREIGN KEY (\`created_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`attendance_group_members\` (
        \`id\` char(36) NOT NULL,
        \`group_id\` char(36) NOT NULL,
        \`christian_id\` char(36) NOT NULL,
        \`added_by\` char(36) NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`UQ_attendance_group_member\` (\`group_id\`, \`christian_id\`),
        INDEX \`IDX_attendance_group_members_group\` (\`group_id\`),
        INDEX \`IDX_attendance_group_members_christian\` (\`christian_id\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_attendance_group_members_group\` FOREIGN KEY (\`group_id\`) REFERENCES \`attendance_groups\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_attendance_group_members_christian\` FOREIGN KEY (\`christian_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`attendance_events\` (
        \`id\` char(36) NOT NULL,
        \`group_id\` char(36) NOT NULL,
        \`title\` varchar(200) NOT NULL,
        \`event_type\` varchar(100) NOT NULL DEFAULT 'Practice',
        \`event_date\` date NOT NULL,
        \`notes\` text NULL,
        \`created_by\` char(36) NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_attendance_events_group_date\` (\`group_id\`, \`event_date\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_attendance_events_group\` FOREIGN KEY (\`group_id\`) REFERENCES \`attendance_groups\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_attendance_events_created_by\` FOREIGN KEY (\`created_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`attendance_records\` (
        \`id\` char(36) NOT NULL,
        \`event_id\` char(36) NOT NULL,
        \`christian_id\` char(36) NOT NULL,
        \`is_present\` tinyint(1) NOT NULL DEFAULT 0,
        \`remarks\` varchar(255) NULL,
        \`marked_by\` char(36) NULL,
        \`marked_at\` datetime NOT NULL,
        UNIQUE INDEX \`UQ_attendance_event_christian\` (\`event_id\`, \`christian_id\`),
        INDEX \`IDX_attendance_records_event\` (\`event_id\`),
        INDEX \`IDX_attendance_records_christian\` (\`christian_id\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_attendance_records_event\` FOREIGN KEY (\`event_id\`) REFERENCES \`attendance_events\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_attendance_records_christian\` FOREIGN KEY (\`christian_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`attendance_records\``);
    await queryRunner.query(`DROP TABLE \`attendance_events\``);
    await queryRunner.query(`DROP TABLE \`attendance_group_members\``);
    await queryRunner.query(`DROP TABLE \`attendance_groups\``);
  }
}

