import { MigrationInterface, QueryRunner } from 'typeorm';

export class PerDateEventAttendance1735000014000
  implements MigrationInterface
{
  name = 'PerDateEventAttendance1735000014000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`attendance_records\`
      ADD COLUMN \`attendance_date\` date NULL
    `);

    await queryRunner.query(`
      UPDATE \`attendance_records\` r
      INNER JOIN \`attendance_events\` e ON e.\`id\` = r.\`event_id\`
      SET r.\`attendance_date\` = COALESCE(DATE(r.\`marked_at\`), e.\`event_date\`)
    `);

    await queryRunner.query(`
      ALTER TABLE \`attendance_records\`
      MODIFY COLUMN \`attendance_date\` date NOT NULL
    `);

    // Drop old unique index if present (need to keep FK index on event_id first)
    await queryRunner.query(`
      ALTER TABLE \`attendance_records\`
      ADD INDEX \`IDX_attendance_records_event_date\` (\`event_id\`, \`attendance_date\`)
    `);

    await queryRunner.query(`
      ALTER TABLE \`attendance_records\`
      DROP INDEX \`UQ_attendance_event_christian\`
    `);

    await queryRunner.query(`
      ALTER TABLE \`attendance_records\`
      ADD UNIQUE INDEX \`UQ_attendance_event_christian_date\` (\`event_id\`, \`christian_id\`, \`attendance_date\`)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`attendance_records\`
      DROP INDEX \`UQ_attendance_event_christian_date\`
    `);

    await queryRunner.query(`
      ALTER TABLE \`attendance_records\`
      ADD UNIQUE INDEX \`UQ_attendance_event_christian\` (\`event_id\`, \`christian_id\`)
    `);

    await queryRunner.query(`
      ALTER TABLE \`attendance_records\`
      DROP INDEX \`IDX_attendance_records_event_date\`
    `);

    await queryRunner.query(`
      ALTER TABLE \`attendance_records\`
      DROP COLUMN \`attendance_date\`
    `);
  }
}

