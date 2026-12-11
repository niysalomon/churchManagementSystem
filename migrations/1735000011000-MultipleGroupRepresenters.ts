import { MigrationInterface, QueryRunner } from 'typeorm';

export class MultipleGroupRepresenters1735000011000
  implements MigrationInterface
{
  name = 'MultipleGroupRepresenters1735000011000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`attendance_group_representers\` (
        \`id\` char(36) NOT NULL,
        \`group_id\` char(36) NOT NULL,
        \`christian_id\` char(36) NOT NULL,
        \`assigned_by\` char(36) NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`UQ_attendance_group_representer\` (\`group_id\`, \`christian_id\`),
        INDEX \`IDX_attendance_group_representers_group\` (\`group_id\`),
        INDEX \`IDX_attendance_group_representers_christian\` (\`christian_id\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_attendance_group_representers_group\` FOREIGN KEY (\`group_id\`) REFERENCES \`attendance_groups\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_attendance_group_representers_christian\` FOREIGN KEY (\`christian_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      INSERT IGNORE INTO \`attendance_group_representers\` (\`id\`, \`group_id\`, \`christian_id\`, \`assigned_by\`)
      SELECT UUID(), \`id\`, \`representer_id\`, \`created_by\`
      FROM \`attendance_groups\`
      WHERE \`representer_id\` IS NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`attendance_group_representers\``);
  }
}

