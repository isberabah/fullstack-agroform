-- CreateEnum
CREATE TYPE "TypeCredits" AS ENUM ('RFIG', 'ETTAHADI');

-- CreateEnum
CREATE TYPE "CategorieCredits" AS ENUM ('CAMPAGNE', 'FEDERATIF', 'MECANISATION', 'IRRIGATION');

-- CreateEnum
CREATE TYPE "TypeDemandeur" AS ENUM ('PHYSIQUE', 'MORALE');

-- CreateTable
CREATE TABLE "Demande" (
    "id" TEXT NOT NULL,
    "typeCredits" "TypeCredits" NOT NULL DEFAULT 'RFIG',
    "categorieCredits" "CategorieCredits" NOT NULL DEFAULT 'CAMPAGNE',
    "sousDomaine" TEXT NOT NULL,
    "montantDemande" DOUBLE PRECISION NOT NULL,
    "dureeMois" TIMESTAMP(3) NOT NULL,
    "typeDemandeur" "TypeDemandeur" NOT NULL,
    "wilaya" TEXT NOT NULL,
    "commune" TEXT NOT NULL,
    "lieuDit" TEXT,
    "latitude" TEXT,
    "longitude" TEXT,
    "numCarteFellah" TEXT,
    "registreCom" TEXT,

    CONSTRAINT "Demande_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Demande_id_key" ON "Demande"("id");
