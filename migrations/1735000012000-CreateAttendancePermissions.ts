import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAttendancePermissions1735000012000
  implements MigrationInterface
{
  name = 'CreateAttendancePermissions1735000012000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`attendance_permission_requests\` (
        \`id\` char(36) NOT NULL,
        \`christian_id\` char(36) NOT NULL,
        \`group_id\` char(36) NOT NULL,
        \`event_id\` char(36) NULL,
        \`request_type\` enum('PERMISSION', 'DELAY') NOT NULL DEFAULT 'PERMISSION',
        \`request_date\` date NOT NULL,
        \`expected_arrival_time\` varchar(20) NULL,
        \`reason\` text NOT NULL,
        \`status\` enum('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
        \`reviewed_by\` char(36) NULL,
        \`reviewed_at\` datetime NULL,
        \`review_notes\` varchar(300) NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_att_perm_christian\` (\`christian_id\`),
        INDEX \`IDX_att_perm_group_date\` (\`group_id\`, \`request_date\`),
        INDEX \`IDX_att_perm_status\` (\`status\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_att_perm_christian\` FOREIGN KEY (\`christian_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_att_perm_group\` FOREIGN KEY (\`group_id\`) REFERENCES \`attendance_groups\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_att_perm_event\` FOREIGN KEY (\`event_id\`) REFERENCES \`attendance_events\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION,
        CONSTRAINT \`FK_att_perm_reviewer\` FOREIGN KEY (\`reviewed_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`attendance_permission_requests\``);
  }
}

