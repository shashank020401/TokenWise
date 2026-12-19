-- CreateEnum
CREATE TYPE "Provider" AS ENUM ('OPENAI', 'ANTHROPIC', 'GOOGLE', 'MISTRAL', 'DEEPSEEK', 'GROQ');

-- CreateEnum
CREATE TYPE "TaskType" AS ENUM ('CHAT', 'CLASSIFICATION_EXTRACTION', 'SUMMARIZATION', 'CODE', 'RAG', 'AGENTIC');

-- CreateEnum
CREATE TYPE "QualityTier" AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- CreateEnum
CREATE TYPE "ReportVisibility" AS ENUM ('PRIVATE', 'PUBLIC');

-- CreateEnum
CREATE TYPE "OptimizationOutcome" AS ENUM ('SIGNIFICANT_SAVINGS', 'MODERATE_SAVINGS', 'ALREADY_EFFICIENT', 'LOW_SPEND', 'NO_SAVINGS');

-- CreateEnum
CREATE TYPE "SpendBand" AS ENUM ('UNDER_50', 'FROM_50_TO_250', 'FROM_250_TO_1000', 'FROM_1000_TO_5000', 'ABOVE_5000');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'UNSUBSCRIBED');

-- CreateEnum
CREATE TYPE "EmailType" AS ENUM ('OPTIMIZATION_REPORT', 'PRICING_SUBSCRIPTION', 'PRICE_DROP_NOTIFICATION');

-- CreateEnum
CREATE TYPE "EmailStatus" AS ENUM ('QUEUED', 'SENT', 'DELIVERED', 'FAILED', 'BOUNCED');

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "last_seen_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "optimization_reports" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'USD',
    "visibility" "ReportVisibility" NOT NULL DEFAULT 'PRIVATE',
    "outcome" "OptimizationOutcome" NOT NULL,
    "current_monthly_cost" DECIMAL(24,8) NOT NULL,
    "optimized_monthly_cost" DECIMAL(24,8) NOT NULL,
    "monthly_savings" DECIMAL(24,8) NOT NULL,
    "annual_savings" DECIMAL(24,8) NOT NULL,
    "savings_percentage" DECIMAL(10,6) NOT NULL,
    "total_workloads" INTEGER NOT NULL,
    "monthly_requests" BIGINT NOT NULL,
    "monthly_input_tokens" BIGINT NOT NULL,
    "monthly_output_tokens" BIGINT NOT NULL,
    "monthly_total_tokens" BIGINT NOT NULL,
    "catalog_version" TEXT NOT NULL,
    "engine_version" TEXT NOT NULL,
    "pricing_verified_at" TIMESTAMP(3) NOT NULL,
    "report_data" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "optimization_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workload_results" (
    "id" TEXT NOT NULL,
    "report_id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "provider" "Provider" NOT NULL,
    "task_type" "TaskType" NOT NULL,
    "quality_tier" "QualityTier" NOT NULL,
    "current_model_id" TEXT NOT NULL,
    "recommended_model_id" TEXT NOT NULL,
    "monthly_requests" BIGINT NOT NULL,
    "input_tokens_per_request" INTEGER NOT NULL,
    "output_tokens_per_request" INTEGER NOT NULL,
    "repeated_prefix_percentage" DECIMAL(7,4) NOT NULL,
    "batch_eligible_percentage" DECIMAL(7,4) NOT NULL,
    "current_monthly_cost" DECIMAL(24,8) NOT NULL,
    "optimized_monthly_cost" DECIMAL(24,8) NOT NULL,
    "monthly_savings" DECIMAL(24,8) NOT NULL,
    "annual_savings" DECIMAL(24,8) NOT NULL,
    "savings_percentage" DECIMAL(10,6) NOT NULL,
    "result_data" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workload_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public_reports" (
    "id" TEXT NOT NULL,
    "public_id" TEXT NOT NULL,
    "report_id" TEXT NOT NULL,
    "snapshot" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "view_count" BIGINT NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revoked_at" TIMESTAMP(3),

    CONSTRAINT "public_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leads" (
    "id" TEXT NOT NULL,
    "report_id" TEXT NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "company" VARCHAR(150),
    "role" VARCHAR(100),
    "monthly_spend_band" "SpendBand",
    "pricing_updates_consent" BOOLEAN NOT NULL DEFAULT false,
    "consented_at" TIMESTAMP(3),
    "source" TEXT NOT NULL DEFAULT 'optimization-report',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pricing_subscriptions" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "unsubscribe_token_hash" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'tokenwise',
    "consented_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unsubscribed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pricing_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_deliveries" (
    "id" TEXT NOT NULL,
    "lead_id" TEXT,
    "subscription_id" TEXT,
    "recipient" VARCHAR(254) NOT NULL,
    "type" "EmailType" NOT NULL,
    "status" "EmailStatus" NOT NULL DEFAULT 'QUEUED',
    "provider_message_id" TEXT,
    "idempotency_key" TEXT NOT NULL,
    "attempt_count" INTEGER NOT NULL DEFAULT 0,
    "error_code" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "sent_at" TIMESTAMP(3),
    "delivered_at" TIMESTAMP(3),
    "failed_at" TIMESTAMP(3),

    CONSTRAINT "email_deliveries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sessions_token_hash_key" ON "sessions"("token_hash");

-- CreateIndex
CREATE INDEX "sessions_expires_at_idx" ON "sessions"("expires_at");

-- CreateIndex
CREATE INDEX "optimization_reports_session_id_created_at_idx" ON "optimization_reports"("session_id", "created_at");

-- CreateIndex
CREATE INDEX "optimization_reports_created_at_idx" ON "optimization_reports"("created_at");

-- CreateIndex
CREATE INDEX "optimization_reports_outcome_idx" ON "optimization_reports"("outcome");

-- CreateIndex
CREATE INDEX "workload_results_provider_idx" ON "workload_results"("provider");

-- CreateIndex
CREATE UNIQUE INDEX "workload_results_report_id_position_key" ON "workload_results"("report_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "public_reports_public_id_key" ON "public_reports"("public_id");

-- CreateIndex
CREATE UNIQUE INDEX "public_reports_report_id_key" ON "public_reports"("report_id");

-- CreateIndex
CREATE INDEX "public_reports_is_active_created_at_idx" ON "public_reports"("is_active", "created_at");

-- CreateIndex
CREATE INDEX "leads_email_idx" ON "leads"("email");

-- CreateIndex
CREATE INDEX "leads_created_at_idx" ON "leads"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "leads_report_id_email_key" ON "leads"("report_id", "email");

-- CreateIndex
CREATE UNIQUE INDEX "pricing_subscriptions_email_key" ON "pricing_subscriptions"("email");

-- CreateIndex
CREATE UNIQUE INDEX "pricing_subscriptions_unsubscribe_token_hash_key" ON "pricing_subscriptions"("unsubscribe_token_hash");

-- CreateIndex
CREATE INDEX "pricing_subscriptions_status_idx" ON "pricing_subscriptions"("status");

-- CreateIndex
CREATE UNIQUE INDEX "email_deliveries_provider_message_id_key" ON "email_deliveries"("provider_message_id");

-- CreateIndex
CREATE UNIQUE INDEX "email_deliveries_idempotency_key_key" ON "email_deliveries"("idempotency_key");

-- CreateIndex
CREATE INDEX "email_deliveries_status_created_at_idx" ON "email_deliveries"("status", "created_at");

-- CreateIndex
CREATE INDEX "email_deliveries_lead_id_idx" ON "email_deliveries"("lead_id");

-- CreateIndex
CREATE INDEX "email_deliveries_subscription_id_idx" ON "email_deliveries"("subscription_id");

-- AddForeignKey
ALTER TABLE "optimization_reports" ADD CONSTRAINT "optimization_reports_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workload_results" ADD CONSTRAINT "workload_results_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "optimization_reports"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public_reports" ADD CONSTRAINT "public_reports_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "optimization_reports"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leads" ADD CONSTRAINT "leads_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "optimization_reports"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_deliveries" ADD CONSTRAINT "email_deliveries_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_deliveries" ADD CONSTRAINT "email_deliveries_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "pricing_subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
