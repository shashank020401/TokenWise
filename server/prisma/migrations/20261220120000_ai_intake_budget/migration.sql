CREATE TABLE "ai_intake_daily_budget" (
    "day" DATE NOT NULL,
    "used_micros" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "ai_intake_daily_budget_pkey" PRIMARY KEY ("day")
);

CREATE TABLE "ai_intake_reservation" (
    "id" UUID NOT NULL,
    "day" DATE NOT NULL,
    "reserved_micros" INTEGER NOT NULL,
    "settled_micros" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ai_intake_reservation_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ai_intake_reservation_day_idx" ON "ai_intake_reservation"("day");
ALTER TABLE "ai_intake_reservation"
    ADD CONSTRAINT "ai_intake_reservation_day_fkey" FOREIGN KEY ("day")
    REFERENCES "ai_intake_daily_budget"("day") ON DELETE RESTRICT ON UPDATE CASCADE;
