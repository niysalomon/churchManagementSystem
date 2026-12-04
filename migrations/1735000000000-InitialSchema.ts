import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1735000000000 implements MigrationInterface {
  name = 'InitialSchema1735000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`homecells\` (
        \`id\` char(36) NOT NULL,
        \`name\` varchar(120) NOT NULL,
        \`description\` text NULL,
        \`location\` varchar(255) NOT NULL,
        \`leader_name\` varchar(120) NOT NULL,
        \`leader_phone\` varchar(30) NOT NULL,
        \`status\` enum('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`UQ_homecells_name\` (\`name\`),
        INDEX \`IDX_homecells_status\` (\`status\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`christians\` (
        \`id\` char(36) NOT NULL,
        \`registration_number\` varchar(40) NOT NULL,
        \`first_name\` varchar(100) NOT NULL,
        \`last_name\` varchar(100) NOT NULL,
        \`phone_number\` varchar(30) NOT NULL,
        \`email\` varchar(180) NOT NULL,
        \`time_you_have_been_here\` enum('LESS_THAN_1_MONTH', '1_TO_6_MONTHS', '6_MONTHS_TO_1_YEAR', '1_TO_3_YEARS', '3_TO_5_YEARS', 'MORE_THAN_5_YEARS') NOT NULL DEFAULT 'LESS_THAN_1_MONTH',
        \`gender\` enum('MALE', 'FEMALE') NOT NULL,
        \`homecell_id\` char(36) NULL,
        \`password_hash\` varchar(255) NOT NULL,
        \`role\` enum('ADMIN', 'CHRISTIAN') NOT NULL DEFAULT 'CHRISTIAN',
        \`profile_status\` enum('PENDING', 'ACTIVE', 'INACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'PENDING',
        \`is_deleted\` tinyint(1) NOT NULL DEFAULT 0,
        \`created_by\` char(36) NULL,
        \`reset_token_hash\` varchar(255) NULL,
        \`reset_token_expires_at\` datetime NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`UQ_christians_registration_number\` (\`registration_number\`),
        UNIQUE INDEX \`UQ_christians_email\` (\`email\`),
        INDEX \`IDX_christians_status_deleted\` (\`profile_status\`, \`is_deleted\`),
        INDEX \`IDX_christians_homecell_id\` (\`homecell_id\`),
        INDEX \`IDX_christians_created_at\` (\`created_at\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_christians_homecell\` FOREIGN KEY (\`homecell_id\`) REFERENCES \`homecells\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`christian_certificates\` (
        \`id\` char(36) NOT NULL,
        \`christian_id\` char(36) NOT NULL,
        \`certificate_number\` varchar(40) NOT NULL,
        \`issue_date\` datetime NOT NULL,
        \`issued_by\` char(36) NULL,
        \`certificate_status\` enum('ISSUED', 'REISSUED', 'REVOKED') NOT NULL DEFAULT 'ISSUED',
        \`reissued_from_id\` char(36) NULL,
        \`reissue_reason\` varchar(255) NULL,
        \`reprint_count\` int NOT NULL DEFAULT 0,
        \`last_printed_at\` datetime NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`UQ_certificates_number\` (\`certificate_number\`),
        INDEX \`IDX_certificates_christian_id\` (\`christian_id\`),
        INDEX \`IDX_certificates_status\` (\`certificate_status\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_certificates_christian\` FOREIGN KEY (\`christian_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_certificates_issued_by\` FOREIGN KEY (\`issued_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`church_settings\` (
        \`id\` char(36) NOT NULL,
        \`church_name\` varchar(200) NOT NULL,
        \`church_logo_url\` text NULL,
        \`church_address\` varchar(300) NOT NULL,
        \`church_contact_info\` varchar(300) NOT NULL,
        \`authorized_leader_name\` varchar(150) NOT NULL,
        \`authorized_leader_position\` varchar(150) NOT NULL,
        \`certificate_footer_text\` text NULL,
        \`require_registration_approval\` tinyint(1) NOT NULL DEFAULT 1,
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`church_settings\``);
    await queryRunner.query(`DROP TABLE \`christian_certificates\``);
    await queryRunner.query(`DROP TABLE \`christians\``);
    await queryRunner.query(`DROP TABLE \`homecells\``);
  }
}

