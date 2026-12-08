import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUpcomingEvents1735000008000 implements MigrationInterface {
  name = 'CreateUpcomingEvents1735000008000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`upcoming_events\` (
        \`id\` char(36) NOT NULL,
        \`title\` varchar(200) NOT NULL,
        \`category\` varchar(100) NOT NULL DEFAULT 'Parish Event',
        \`event_date\` date NOT NULL,
        \`start_time\` varchar(20) NULL,
        \`end_time\` varchar(20) NULL,
        \`venue\` varchar(255) NOT NULL,
        \`description\` text NULL,
        \`photo_url\` longtext NULL,
        \`is_published\` tinyint(1) NOT NULL DEFAULT 1,
        \`created_by\` char(36) NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_upcoming_events_date\` (\`event_date\`),
        INDEX \`IDX_upcoming_events_published\` (\`is_published\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_upcoming_events_created_by\` FOREIGN KEY (\`created_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      INSERT INTO \`upcoming_events\` (\`id\`, \`title\`, \`category\`, \`event_date\`, \`start_time\`, \`end_time\`, \`venue\`, \`description\`, \`photo_url\`, \`is_published\`)
      VALUES
        (UUID(), 'Parish Thanksgiving & Harvest Sunday', 'Parish Worship', '2026-12-14', '08:00', '12:30', 'EAR Remera Main Sanctuary', 'A united bilingual thanksgiving service celebrating God\\'s faithfulness across all homecells and parish ministries.', NULL, 1),
        (UUID(), 'Nine Lessons & Christmas Carols Service', 'Music & Carols', '2026-12-21', '16:00', '18:30', 'EAR Remera Main Sanctuary', 'An evening of Scripture readings, Parish Choir anthems, candlelit carols, and Advent reflections for the whole community.', NULL, 1),
        (UUID(), 'Baptism & Confirmation Preparation Launch', 'Discipleship', '2027-01-10', '09:00', '11:00', 'Parish Catechism Hall', 'Orientation for new believers and youth preparing for Christian baptism and Anglican confirmation.', NULL, 1),
        (UUID(), 'Homecell Leaders & Stewards Summit', 'Leadership', '2027-01-24', '08:30', '13:00', 'EAR Remera Conference Room', 'Annual vision alignment, pastoral care training, and member registry planning for all cell leaders.', NULL, 1)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`upcoming_events\``);
  }
}

