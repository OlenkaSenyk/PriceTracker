import type { MigrationInterface, QueryRunner } from "typeorm";

const TABLES = ["migrations", "products", "price_snapshots", "user_profiles", "alert_rules"];

export class EnableRowLevelSecurity1795825152424 implements MigrationInterface {
    name = 'EnableRowLevelSecurity1795825152424'

    public async up(queryRunner: QueryRunner): Promise<void> {
        for (const table of TABLES) {
            await queryRunner.query(`ALTER TABLE "${table}" ENABLE ROW LEVEL SECURITY`);
        }
    }

    public async down(): Promise<void> {}

}
