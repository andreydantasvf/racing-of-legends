-- AlterTable
ALTER TABLE "riot_account" ADD COLUMN     "verificationIconId" INTEGER,
ADD COLUMN     "verified" BOOLEAN NOT NULL DEFAULT false;
