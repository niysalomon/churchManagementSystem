import { MigrationInterface, QueryRunner } from 'typeorm';

export class SacramentDetailsAndPhoneLogin1735000003000
  implements MigrationInterface
{
  name = 'SacramentDetailsAndPhoneLogin1735000003000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`christians\`
      MODIFY COLUMN \`email\` varchar(180) NULL,
      ADD UNIQUE INDEX \`UQ_christians_phone_number\` (\`phone_number\`),
      DROP COLUMN \`baptism_godparents\`,
      DROP COLUMN \`confirmation_godparents\`,
      ADD COLUMN \`baptized_by\` varchar(150) NULL AFTER \`baptism_date\`,
      ADD COLUMN \`baptism_godparent_1\` varchar(150) NULL AFTER \`baptized_by\`,
      ADD COLUMN \`baptism_godparent_2\` varchar(150) NULL AFTER \`baptism_godparent_1\`,
      ADD COLUMN \`baptism_godparent_3\` varchar(150) NULL AFTER \`baptism_godparent_2\`,
      ADD COLUMN \`confirmed_by\` varchar(150) NULL AFTER \`confirmation_date\`,
      ADD COLUMN \`confirmation_godparent_1\` varchar(150) NULL AFTER \`confirmed_by\`,
      ADD COLUMN \`confirmation_godparent_2\` varchar(150) NULL AFTER \`confirmation_godparent_1\`,
      ADD COLUMN \`confirmation_godparent_3\` varchar(150) NULL AFTER \`confirmation_godparent_2\`
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`christians\`
      DROP INDEX \`UQ_christians_phone_number\`,
      MODIFY COLUMN \`email\` varchar(180) NOT NULL,
      DROP COLUMN \`confirmation_godparent_3\`,
      DROP COLUMN \`confirmation_godparent_2\`,
      DROP COLUMN \`confirmation_godparent_1\`,
      DROP COLUMN \`confirmed_by\`,
      DROP COLUMN \`baptism_godparent_3\`,
      DROP COLUMN \`baptism_godparent_2\`,
      DROP COLUMN \`baptism_godparent_1\`,
      DROP COLUMN \`baptized_by\`,
      ADD COLUMN \`baptism_godparents\` varchar(255) NULL AFTER \`baptism_date\`,
      ADD COLUMN \`confirmation_godparents\` varchar(255) NULL AFTER \`confirmation_date\`
    `);
  }
}

