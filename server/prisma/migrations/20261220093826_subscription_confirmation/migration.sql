/*
  Warnings:

  - A unique constraint covering the columns `[confirmation_token_hash]` on the table `pricing_subscriptions` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "SubscriptionStatus" ADD VALUE 'PENDING';

-- AlterTable
ALTER TABLE "pricing_subscriptions" ADD COLUMN     "confirmation_expires_at" TIMESTAMP(3),
ADD COLUMN     "confirmation_token_hash" TEXT,
ALTER COLUMN "status" SET DEFAULT 'PENDING',
ALTER COLUMN "unsubscribe_token_hash" DROP NOT NULL,
ALTER COLUMN "consented_at" DROP NOT NULL,
ALTER COLUMN "consented_at" DROP DEFAULT;

-- CreateIndex
CREATE UNIQUE INDEX "pricing_subscriptions_confirmation_token_hash_key" ON "pricing_subscriptions"("confirmation_token_hash");
