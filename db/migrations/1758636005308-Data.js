module.exports = class Data1758636005308 {
    name = 'Data1758636005308'

    async up(db) {
        await db.query(`CREATE TABLE "hedera_transaction" ("id" character varying NOT NULL, "block" integer NOT NULL, "from" text NOT NULL, "to" text NOT NULL, "value" numeric NOT NULL, "tx_hash" text NOT NULL, "timestamp" TIMESTAMP WITH TIME ZONE NOT NULL, "indexed_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_e61cb80563bf337abdca9e250bc" PRIMARY KEY ("id"))`)
        await db.query(`CREATE INDEX "IDX_c57457ce90a65bdc8b41d079cf" ON "hedera_transaction" ("from") `)
        await db.query(`CREATE INDEX "IDX_61f77496190c8b99c11d768104" ON "hedera_transaction" ("to") `)
    }

    async down(db) {
        await db.query(`DROP TABLE "hedera_transaction"`)
        await db.query(`DROP INDEX "public"."IDX_c57457ce90a65bdc8b41d079cf"`)
        await db.query(`DROP INDEX "public"."IDX_61f77496190c8b99c11d768104"`)
    }
}
