/*
  Warnings:

  - Changed the type of `referenceType` on the `Transaction` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "TransactionReferenceType" AS ENUM ('PAYOUT', 'WITHDRAWAL');

-- AlterTable
ALTER TABLE "Transaction" DROP COLUMN "referenceType",
ADD COLUMN     "referenceType" "TransactionReferenceType" NOT NULL;
