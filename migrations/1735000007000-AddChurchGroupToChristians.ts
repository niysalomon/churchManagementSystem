import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddChurchGroupToChristians1735000007000
  implements MigrationInterface
{
  name = 'AddChurchGroupToChristians1735000007000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`christians\`
      ADD COLUMN \`has_group\` tinyint(1) NOT NULL DEFAULT 0 AFTER \`confirmation_godparent_3\`,
      ADD COLUMN \`church_group\` enum('FATHERS_UNION', 'MOTHERS_UNION', 'YOUTH_UNION', 'QUEENS', 'OTHERS') NULL AFTER \`has_group\`,
      ADD COLUMN \`other_group_name\` varchar(150) NULL AFTER \`church_group\`
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`christians\`
      DROP COLUMN \`other_group_name\`,
      DROP COLUMN \`church_group\`,
      DROP COLUMN \`has_group\`
    `);
  }
}

