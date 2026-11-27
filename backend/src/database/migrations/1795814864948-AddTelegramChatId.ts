import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTelegramChatId1795814864948 implements MigrationInterface {
    name = 'AddTelegramChatId1795814864948'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_profiles" ADD "telegram_chat_id" character varying`);
        await queryRunner.query(`ALTER TABLE "alert_rules" ALTER COLUMN "channel" SET DEFAULT 'telegram'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "alert_rules" ALTER COLUMN "channel" SET DEFAULT 'email'`);
        await queryRunner.query(`ALTER TABLE "user_profiles" DROP COLUMN "telegram_chat_id"`);
    }

}
