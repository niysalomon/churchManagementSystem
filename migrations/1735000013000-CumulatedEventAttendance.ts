import { MigrationInterface, QueryRunner } from 'typeorm';

export class CumulatedEventAttendance1735000013000
  implements MigrationInterface
{
  name = 'CumulatedEventAttendance1735000013000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`attendance_events\`
      ADD COLUMN \`application_count\` int NOT NULL DEFAULT 0,
      ADD COLUMN \`last_marked_at\` datetime NULL
    `);

    await queryRunner.query(`
      ALTER TABLE \`attendance_records\`
      ADD COLUMN \`present_count\` int NOT NULL DEFAULT 0,
      ADD COLUMN \`applied_count\` int NOT NULL DEFAULT 0
    `);

    // Backfill existing events that already have attendance records
    await queryRunner.query(`
      UPDATE \`attendance_events\` e
      SET
        \`application_count\` = 1,
        \`last_marked_at\` = (
          SELECT MAX(r.\`marked_at\`)
          FROM \`attendance_records\` r
          WHERE r.\`event_id\` = e.\`id\`
        )
      WHERE EXISTS (
        SELECT 1 FROM \`attendance_records\` r WHERE r.\`event_id\` = e.\`id\`
      )
    `);

    await queryRunner.query(`
      UPDATE \`attendance_records\`
      SET
        \`applied_count\` = 1,
        \`present_count\` = CASE WHEN \`is_present\` = 1 THEN 1 ELSE 0 END
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`attendance_records\`
      DROP COLUMN \`applied_count\`,
      DROP COLUMN \`present_count\`
    `);

    await queryRunner.query(`
      ALTER TABLE \`attendance_events\`
      DROP COLUMN \`last_marked_at\`,
      DROP COLUMN \`application_count\`
    `);
  }
}

