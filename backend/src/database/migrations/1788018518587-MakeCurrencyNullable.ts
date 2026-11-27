import { MigrationInterface, QueryRunner } from "typeorm";

export class MakeCurrencyNullable1788018518587 implements MigrationInterface {
    name = 'MakeCurrencyNullable1788018518587'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ALTER COLUMN "currency" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ALTER COLUMN "currency" SET NOT NULL`);
    }

}
