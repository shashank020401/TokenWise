import { randomUUID } from "node:crypto";
import {
  DAILY_LIMIT_MICROS, RESERVATION_MICROS, GEMINI_MAX_INPUT_TOKENS,
  GEMINI_MAX_OUTPUT_TOKENS, GEMINI_INPUT_PER_MILLION, GEMINI_OUTPUT_PER_MILLION,
} from "../../config/intakeConfig.js";
import type { AiBudgetStore, GeminiUsage } from "../../types/intake.js";

/** Structural subset of PrismaClient; static SQL with bound parameters only. */
export interface BudgetPrismaClient {
  $queryRaw<T = unknown>(query: TemplateStringsArray, ...values: unknown[]): Promise<T>;
}

export function assertReservationBounds(): void {
  // USD per million tokens numerically equals microdollars per token.
  // Reserve for the full documented max input and twice the full output limit,
  // leaving room for hidden reasoning even though request output is capped at 8192.
  const worst = Math.ceil(
    GEMINI_MAX_INPUT_TOKENS * GEMINI_INPUT_PER_MILLION +
    2 * GEMINI_MAX_OUTPUT_TOKENS * GEMINI_OUTPUT_PER_MILLION,
  );
  if (RESERVATION_MICROS < worst || RESERVATION_MICROS > DAILY_LIMIT_MICROS ||
      DAILY_LIMIT_MICROS > 5_000_000) {
    throw new Error("Unsafe AI budget configuration.");
  }
}

/** Conservative settling amount; invalid/unexpected usage keeps the original reservation. */
export function getSettledMicros(usage: GeminiUsage): number | null {
  const { promptTokenCount: input, totalTokenCount: total } = usage;
  if (!Number.isSafeInteger(input) || !Number.isSafeInteger(total) ||
      input < 1 || input > GEMINI_MAX_INPUT_TOKENS || total < input ||
      total - input > 2 * GEMINI_MAX_OUTPUT_TOKENS) return null;
  const rounded = Math.ceil(
    (input * GEMINI_INPUT_PER_MILLION + (total - input) * GEMINI_OUTPUT_PER_MILLION) * 1.10,
  );
  if (!Number.isSafeInteger(rounded) || rounded > RESERVATION_MICROS || rounded < 1) return null;
  return rounded;
}

/**
 * A shared PostgreSQL ledger. Each reserve/settle operation is a single
 * statement; concurrent requests contend on the same UTC-day row.
 * Failed calls, timeouts, and failed settlements retain their full reservation.
 */
export function createPostgresBudgetStore(db: BudgetPrismaClient): AiBudgetStore {
  assertReservationBounds();
  return {
    async reserve() {
      const id = randomUUID();
      const result = await db.$queryRaw<{ id: string }[]>`
        WITH updated_budget AS (
          INSERT INTO "ai_intake_daily_budget" ("day", "used_micros")
          VALUES ((CURRENT_TIMESTAMP AT TIME ZONE 'UTC')::date, ${RESERVATION_MICROS}::integer)
          ON CONFLICT ("day") DO UPDATE
          SET "used_micros" = "ai_intake_daily_budget"."used_micros" + EXCLUDED."used_micros"
          WHERE "ai_intake_daily_budget"."used_micros" <=
            ${DAILY_LIMIT_MICROS}::integer - EXCLUDED."used_micros"
          RETURNING "day"
        )
        INSERT INTO "ai_intake_reservation" ("id", "day", "reserved_micros")
        SELECT ${id}::uuid, "day", ${RESERVATION_MICROS}::integer FROM updated_budget
        RETURNING "id"
      `;
      return result[0]?.id ?? null;
    },
    async settle(id, chargedMicros) {
      if (!Number.isSafeInteger(chargedMicros) || chargedMicros < 1 ||
          chargedMicros > RESERVATION_MICROS) throw new RangeError("Invalid settled cost.");
      // The conditional update makes settling a reservation idempotent.
      // No refund can be made twice, including across multiple server instances.
      await db.$queryRaw<Array<{ day: Date }>>`
        WITH settled AS (
          UPDATE "ai_intake_reservation"
          SET "settled_micros" = ${chargedMicros}::integer
          WHERE "id" = ${id}::uuid
            AND "settled_micros" IS NULL
            AND "reserved_micros" >= ${chargedMicros}::integer
          RETURNING "day", "reserved_micros", "settled_micros"
        )
        UPDATE "ai_intake_daily_budget" AS budget
        SET "used_micros" = budget."used_micros" -
          (settled."reserved_micros" - settled."settled_micros")
        FROM settled
        WHERE budget."day" = settled."day"
        RETURNING budget."day"
      `;
    },
  };
}
