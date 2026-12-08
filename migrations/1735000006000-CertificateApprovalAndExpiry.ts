import { MigrationInterface, QueryRunner } from 'typeorm';

export class CertificateApprovalAndExpiry1735000006000
  implements MigrationInterface
{
  name = 'CertificateApprovalAndExpiry1735000006000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`christian_certificates\`
      MODIFY COLUMN \`certificate_number\` varchar(40) NULL,
      MODIFY COLUMN \`issue_date\` datetime NULL,
      MODIFY COLUMN \`certificate_status\` enum('PENDING', 'ISSUED', 'REISSUED', 'REVOKED', 'REJECTED') NOT NULL DEFAULT 'ISSUED',
      ADD COLUMN \`download_expires_at\` datetime NULL AFTER \`issue_date\`,
      ADD COLUMN \`applied_at\` datetime NULL AFTER \`download_expires_at\`,
      ADD COLUMN \`rejection_reason\` varchar(255) NULL AFTER \`reissue_reason\`
    `);

    await queryRunner.query(`
      UPDATE \`christian_certificates\`
      SET \`download_expires_at\` = DATE_ADD(\`issue_date\`, INTERVAL 6 MONTH)
      WHERE \`issue_date\` IS NOT NULL AND \`download_expires_at\` IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`christian_certificates\`
      DROP COLUMN \`rejection_reason\`,
      DROP COLUMN \`applied_at\`,
      DROP COLUMN \`download_expires_at\`,
      MODIFY COLUMN \`certificate_status\` enum('ISSUED', 'REISSUED', 'REVOKED') NOT NULL DEFAULT 'ISSUED',
      MODIFY COLUMN \`issue_date\` datetime NOT NULL,
      MODIFY COLUMN \`certificate_number\` varchar(40) NOT NULL
    `);
  }
}

