import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProfilePictureToChristians1735000004000
  implements MigrationInterface
{
  name = 'AddProfilePictureToChristians1735000004000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`christians\`
      ADD COLUMN \`profile_picture_url\` longtext NULL AFTER \`homecell_id\`
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`christians\`
      DROP COLUMN \`profile_picture_url\`
    `);
  }
}

