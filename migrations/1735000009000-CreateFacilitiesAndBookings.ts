import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateFacilitiesAndBookings1735000009000
  implements MigrationInterface
{
  name = 'CreateFacilitiesAndBookings1735000009000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`church_facilities\` (
        \`id\` char(36) NOT NULL,
        \`name\` varchar(180) NOT NULL,
        \`capacity\` int NULL,
        \`location\` varchar(255) NULL,
        \`description\` text NULL,
        \`photo_url\` longtext NULL,
        \`is_available\` tinyint(1) NOT NULL DEFAULT 1,
        \`created_by\` char(36) NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_church_facilities_available\` (\`is_available\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_church_facilities_created_by\` FOREIGN KEY (\`created_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`facility_bookings\` (
        \`id\` char(36) NOT NULL,
        \`facility_id\` char(36) NOT NULL,
        \`christian_id\` char(36) NOT NULL,
        \`booking_date\` date NOT NULL,
        \`start_time\` varchar(20) NOT NULL,
        \`end_time\` varchar(20) NOT NULL,
        \`purpose\` varchar(255) NOT NULL,
        \`notes\` text NULL,
        \`status\` enum('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
        \`rejection_reason\` varchar(300) NULL,
        \`reviewed_by\` char(36) NULL,
        \`reviewed_at\` datetime NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_facility_bookings_facility_date\` (\`facility_id\`, \`booking_date\`),
        INDEX \`IDX_facility_bookings_status\` (\`status\`),
        INDEX \`IDX_facility_bookings_christian\` (\`christian_id\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_facility_bookings_facility\` FOREIGN KEY (\`facility_id\`) REFERENCES \`church_facilities\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_facility_bookings_christian\` FOREIGN KEY (\`christian_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_facility_bookings_reviewer\` FOREIGN KEY (\`reviewed_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`facility_bookings\``);
    await queryRunner.query(`DROP TABLE \`church_facilities\``);
  }
}

