import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAlertRules1788043406819 implements MigrationInterface {
    name = 'AddAlertRules1788043406819'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."alert_rules_rule_type_enum" AS ENUM('price_below', 'percent_drop', 'any_change')`);
        await queryRunner.query(`CREATE TYPE "public"."alert_rules_channel_enum" AS ENUM('email', 'telegram')`);
        await queryRunner.query(`CREATE TABLE "alert_rules" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "product_id" uuid NOT NULL, "rule_type" "public"."alert_rules_rule_type_enum" NOT NULL, "threshold_value" numeric, "channel" "public"."alert_rules_channel_enum" NOT NULL DEFAULT 'email', "enabled" boolean NOT NULL DEFAULT true, "last_triggered_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_ae580564f087ffab9d229225aec" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "alert_rules" ADD CONSTRAINT "FK_b167bf0c07ee3d067957b7b64c3" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "alert_rules" DROP CONSTRAINT "FK_b167bf0c07ee3d067957b7b64c3"`);
        await queryRunner.query(`DROP TABLE "alert_rules"`);
        await queryRunner.query(`DROP TYPE "public"."alert_rules_channel_enum"`);
        await queryRunner.query(`DROP TYPE "public"."alert_rules_rule_type_enum"`);
    }

}
