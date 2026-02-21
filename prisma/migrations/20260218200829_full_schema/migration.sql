/*
  Warnings:

  - The values [AGENT_ADMINISTRATIF,AGENT_BANQUE_BADR,AGENT_DSA_WILAYA] on the enum `Role` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('SUPPER_ADMIN', 'AGENT_BADR', 'AGENT_DSA', 'COMMISSION_WILAYA', 'COMMISSION_NATIONALE', 'MINISTERE_AGRICULTURE', 'ADMIN', 'USER', 'DEMANDEUR');
ALTER TABLE "public"."user" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "public"."user" ALTER COLUMN "typeRole" DROP DEFAULT;
ALTER TABLE "user" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TABLE "user" ALTER COLUMN "typeRole" TYPE "Role_new" USING ("typeRole"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "public"."Role_old";
ALTER TABLE "user" ALTER COLUMN "role" SET DEFAULT 'USER';
ALTER TABLE "user" ALTER COLUMN "typeRole" SET DEFAULT 'DEMANDEUR';
COMMIT;
