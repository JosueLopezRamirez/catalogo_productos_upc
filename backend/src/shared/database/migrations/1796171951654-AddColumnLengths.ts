import { MigrationInterface, QueryRunner } from "typeorm";

export class AddColumnLengths1796171951654 implements MigrationInterface {
    name = 'AddColumnLengths1796171951654'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product" ALTER COLUMN "description" TYPE character varying(500)`);
        await queryRunner.query(`ALTER TABLE "product" ALTER COLUMN "addedBy" TYPE character varying(100)`);
        await queryRunner.query(`ALTER TABLE "product" ALTER COLUMN "modifiedBy" TYPE character varying(100)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product" ALTER COLUMN "description" TYPE character varying`);
        await queryRunner.query(`ALTER TABLE "product" ALTER COLUMN "addedBy" TYPE character varying`);
        await queryRunner.query(`ALTER TABLE "product" ALTER COLUMN "modifiedBy" TYPE character varying`);
    }
}
