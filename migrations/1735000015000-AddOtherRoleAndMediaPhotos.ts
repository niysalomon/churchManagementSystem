import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOtherRoleAndMediaPhotos1735000015000
  implements MigrationInterface
{
  name = 'AddOtherRoleAndMediaPhotos1735000015000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`christians\`
      ADD COLUMN \`other_role\` varchar(100) NULL
    `);

    await queryRunner.query(`
      CREATE TABLE \`photos\` (
        \`id\` char(36) NOT NULL,
        \`filename\` varchar(255) NOT NULL,
        \`original_name\` varchar(255) NOT NULL,
        \`mime_type\` varchar(100) NOT NULL,
        \`size_bytes\` int unsigned NOT NULL,
        \`uploaded_by\` char(36) NULL,
        \`uploaded_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX \`IDX_photos_uploaded_at\` (\`uploaded_at\`),
        CONSTRAINT \`FK_photos_uploaded_by\` FOREIGN KEY (\`uploaded_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL,
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`photos\``);
    await queryRunner.query(`
      ALTER TABLE \`christians\`
      DROP COLUMN \`other_role\`
    `);
  }
}

