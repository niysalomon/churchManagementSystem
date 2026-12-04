import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChurchServicesAndTasks1735000005000 implements MigrationInterface {
  name = 'ChurchServicesAndTasks1735000005000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`church_services\` (
        \`id\` char(36) NOT NULL,
        \`title\` varchar(200) NOT NULL,
        \`service_date\` date NOT NULL,
        \`start_time\` varchar(10) NOT NULL,
        \`end_time\` varchar(10) NOT NULL,
        \`location\` varchar(255) NOT NULL,
        \`description\` text NULL,
        \`status\` enum('SCHEDULED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'SCHEDULED',
        \`created_by\` char(36) NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_church_services_date\` (\`service_date\`),
        INDEX \`IDX_church_services_status\` (\`status\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_church_services_created_by\` FOREIGN KEY (\`created_by\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`church_service_tasks\` (
        \`id\` char(36) NOT NULL,
        \`service_id\` char(36) NOT NULL,
        \`task_name\` varchar(200) NOT NULL,
        \`assigned_to\` varchar(150) NOT NULL,
        \`assigned_christian_id\` char(36) NULL,
        \`start_time\` varchar(10) NULL,
        \`end_time\` varchar(10) NULL,
        \`notes\` varchar(255) NULL,
        \`sort_order\` int NOT NULL DEFAULT 0,
        INDEX \`IDX_service_tasks_service_id\` (\`service_id\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_service_tasks_service\` FOREIGN KEY (\`service_id\`) REFERENCES \`church_services\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_service_tasks_christian\` FOREIGN KEY (\`assigned_christian_id\`) REFERENCES \`christians\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`church_service_tasks\``);
    await queryRunner.query(`DROP TABLE \`church_services\``);
  }
}

