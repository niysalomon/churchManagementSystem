import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChristianPastoralAndCertificates1735000001000
  implements MigrationInterface
{
  name = 'ChristianPastoralAndCertificates1735000001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`christian_recommendations\` (
        \`id\` char(36) NOT NULL,
        \`christian_id\` char(36) NOT NULL,
        \`recommendation_number\` varchar(40) NOT NULL,
        \`purpose\` varchar(200) NOT NULL,
        \`recipient_name\` varchar(200) NOT NULL,
        \`content\` text NOT NULL,
        \`issue_date\` datetime NOT NULL,
        \`valid_until\` datetime NULL,
        \`issued_by\` char(36) NULL,
        \`status\` enum('ISSUED', 'REVOKED') NOT NULL DEFAULT 'ISSUED',
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`UQ_recommendations_number\` (\`recommendation_number\`),
        INDEX \`IDX_recommendations_christian_id\` (\`christian_id\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_recommendations_christian\` FOREIGN KEY (\`christian_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_recommendations_issued_by\` FOREIGN KEY (\`issued_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`marriage_certificates\` (
        \`id\` char(36) NOT NULL,
        \`christian_id\` char(36) NOT NULL,
        \`certificate_number\` varchar(40) NOT NULL,
        \`spouse_full_name\` varchar(200) NOT NULL,
        \`spouse_phone\` varchar(30) NULL,
        \`marriage_date\` date NOT NULL,
        \`marriage_place\` varchar(255) NOT NULL,
        \`officiating_minister\` varchar(150) NOT NULL,
        \`witness_one_name\` varchar(150) NOT NULL,
        \`witness_two_name\` varchar(150) NOT NULL,
        \`issue_date\` datetime NOT NULL,
        \`issued_by\` char(36) NULL,
        \`status\` enum('ISSUED', 'REVOKED') NOT NULL DEFAULT 'ISSUED',
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`UQ_marriage_certs_number\` (\`certificate_number\`),
        INDEX \`IDX_marriage_certs_christian_id\` (\`christian_id\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_marriage_certs_christian\` FOREIGN KEY (\`christian_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_marriage_certs_issued_by\` FOREIGN KEY (\`issued_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`christian_notes\` (
        \`id\` char(36) NOT NULL,
        \`christian_id\` char(36) NOT NULL,
        \`title\` varchar(180) NOT NULL,
        \`category\` enum('PASTORAL', 'ADMINISTRATIVE', 'COUNSELING', 'FOLLOW_UP') NOT NULL DEFAULT 'PASTORAL',
        \`content\` text NOT NULL,
        \`created_by\` char(36) NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_notes_christian_id\` (\`christian_id\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_notes_christian\` FOREIGN KEY (\`christian_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_notes_created_by\` FOREIGN KEY (\`created_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`christian_visits\` (
        \`id\` char(36) NOT NULL,
        \`christian_id\` char(36) NOT NULL,
        \`visit_date\` datetime NOT NULL,
        \`visit_type\` enum('HOME_VISIT', 'HOSPITAL_VISIT', 'PASTORAL_FOLLOW_UP', 'NEW_MEMBER_WELCOME', 'BEREAVEMENT_SUPPORT') NOT NULL DEFAULT 'HOME_VISIT',
        \`assigned_visitor_name\` varchar(150) NOT NULL,
        \`assigned_visitor_phone\` varchar(30) NULL,
        \`location\` varchar(255) NULL,
        \`purpose\` text NOT NULL,
        \`outcome_notes\` text NULL,
        \`status\` enum('PLANNED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PLANNED',
        \`created_by\` char(36) NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_visits_christian_id\` (\`christian_id\`),
        INDEX \`IDX_visits_status\` (\`status\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_visits_christian\` FOREIGN KEY (\`christian_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_visits_created_by\` FOREIGN KEY (\`created_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`christian_visits\``);
    await queryRunner.query(`DROP TABLE \`christian_notes\``);
    await queryRunner.query(`DROP TABLE \`marriage_certificates\``);
    await queryRunner.query(`DROP TABLE \`christian_recommendations\``);
  }
}

