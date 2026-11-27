import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1788017751932 implements MigrationInterface {
    name = 'InitialSchema1788017751932'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."products_status_enum" AS ENUM('active', 'paused', 'error')`);
        await queryRunner.query(`CREATE TABLE "products" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "url" text NOT NULL, "name" character varying, "image_url" text, "source_domain" character varying NOT NULL, "currency" character varying NOT NULL, "current_price" numeric, "target_price" numeric, "last_checked_at" TIMESTAMP WITH TIME ZONE, "refresh_interval_hours" integer, "status" "public"."products_status_enum" NOT NULL DEFAULT 'active', "last_error" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_176b502c5ebd6e72cafbd9d6f7" ON "products"  ("user_id") `);
        await queryRunner.query(`CREATE TABLE "price_snapshots" ("id" BIGSERIAL NOT NULL, "product_id" uuid NOT NULL, "price" numeric NOT NULL, "currency" character varying NOT NULL, "checked_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_506dbfba578050df342b613daec" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_47123e0061cf98951969022b2e" ON "price_snapshots"  ("product_id", "checked_at") `);
        await queryRunner.query(`CREATE TABLE "user_profiles" ("id" uuid NOT NULL, "display_name" character varying, "default_currency" character varying NOT NULL DEFAULT 'USD', "timezone" character varying, "default_refresh_interval_hours" integer NOT NULL DEFAULT '4', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_1ec6662219f4605723f1e41b6cb" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "FK_176b502c5ebd6e72cafbd9d6f70" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "price_snapshots" ADD CONSTRAINT "FK_ab8dd2bb2a61315386dc9fe90b8" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_profiles" ADD CONSTRAINT "FK_1ec6662219f4605723f1e41b6cb" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_profiles" DROP CONSTRAINT "FK_1ec6662219f4605723f1e41b6cb"`);
        await queryRunner.query(`ALTER TABLE "price_snapshots" DROP CONSTRAINT "FK_ab8dd2bb2a61315386dc9fe90b8"`);
        await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "FK_176b502c5ebd6e72cafbd9d6f70"`);
        await queryRunner.query(`DROP TABLE "user_profiles"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_47123e0061cf98951969022b2e"`);
        await queryRunner.query(`DROP TABLE "price_snapshots"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_176b502c5ebd6e72cafbd9d6f7"`);
        await queryRunner.query(`DROP TABLE "products"`);
        await queryRunner.query(`DROP TYPE "public"."products_status_enum"`);
    }

}
