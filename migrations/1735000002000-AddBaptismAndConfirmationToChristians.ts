import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBaptismAndConfirmationToChristians1735000002000
  implements MigrationInterface
{
  name = 'AddBaptismAndConfirmationToChristians1735000002000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`christians\`
      ADD COLUMN \`is_baptized\` tinyint(1) NOT NULL DEFAULT 0 AFTER \`homecell_id\`,
      ADD COLUMN \`baptism_date\` date NULL AFTER \`is_baptized\`,
      ADD COLUMN \`baptism_godparents\` varchar(255) NULL AFTER \`baptism_date\`,
      ADD COLUMN \`is_confirmed\` tinyint(1) NOT NULL DEFAULT 0 AFTER \`baptism_godparents\`,
      ADD COLUMN \`confirmation_date\` date NULL AFTER \`is_confirmed\`,
      ADD COLUMN \`confirmation_godparents\` varchar(255) NULL AFTER \`confirmation_date\`
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`christians\`
      DROP COLUMN \`confirmation_godparents\`,
      DROP COLUMN \`confirmation_date\`,
      DROP COLUMN \`is_confirmed\`,
      DROP COLUMN \`baptism_godparents\`,
      DROP COLUMN \`baptism_date\`,
      DROP COLUMN \`is_baptized\`
    `);
  }
}

