import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

import prisma from "../../src/config/database.js";

import {
  createPostgresBudgetStore,
} from "../../src/services/ai/budgetStore.js";

import {
  DAILY_LIMIT_MICROS,
  RESERVATION_MICROS,
} from "../../src/config/intakeConfig.js";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const budget = createPostgresBudgetStore(prisma);

const reservationIds = new Set<string>();

let testDay: Date;

let startingBalance = 0;

const MAX_RESERVATIONS = Math.floor(
  DAILY_LIMIT_MICROS / RESERVATION_MICROS
);

/* ====================================================== */
/* DATABASE HELPERS                                       */
/* ====================================================== */

async function getDatabaseDay() {
  const rows = await prisma.$queryRaw<
    Array<{ day: Date }>
  >`
    SELECT
      (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')::date
      AS day
  `;

  if (!rows[0]) {
    throw new Error(
      "Unable to read database date."
    );
  }

  return rows[0].day;
}

async function getBalance() {
  const row =
    await prisma.aiIntakeDailyBudget.findUnique({
      where: {
        day: testDay,
      },
    });

  return row?.usedMicros ?? 0;
}

async function reserve() {
  const id = await budget.reserve();

  if (id) {
    reservationIds.add(id);
  }

  return id;
}

async function assertSameDay() {
  const current = await getDatabaseDay();

  if (
    current.getTime() !== testDay.getTime()
  ) {
    throw new Error(
      "UTC date changed during the test."
    );
  }
}

/* ====================================================== */
/* SAFETY CHECKS                                          */
/* ====================================================== */

beforeAll(async () => {
  testDay = await getDatabaseDay();

  startingBalance = await getBalance();

  if (startingBalance !== 0) {
    throw new Error(
      "Use a fresh test database with an empty AI budget."
    );
  }

  expect(DAILY_LIMIT_MICROS)
    .toBeLessThanOrEqual(5_000_000);

  expect(MAX_RESERVATIONS)
    .toBeGreaterThan(0);
});

/* ====================================================== */
/* TARGETED CLEANUP                                       */
/* ====================================================== */

afterAll(async () => {
  const ids = [...reservationIds];

  if (ids.length === 0) {
    return;
  }

  await prisma.$transaction(async (tx) => {
    const rows =
      await tx.aiIntakeReservation.findMany({
        where: {
          id: {
            in: ids,
          },
        },
      });

    const refunds = new Map<
      number,
      {
        day: Date;
        amount: number;
      }
    >();

    for (const row of rows) {
      const key = row.day.getTime();

      const current = refunds.get(key);

      const amount =
        row.settledMicros ??
        row.reservedMicros;

      refunds.set(key, {
        day: row.day,

        amount:
          (current?.amount ?? 0) + amount,
      });
    }

    await tx.aiIntakeReservation.deleteMany({
      where: {
        id: {
          in: ids,
        },
      },
    });

    for (const refund of refunds.values()) {
      await tx.aiIntakeDailyBudget.update({
        where: {
          day: refund.day,
        },

        data: {
          usedMicros: {
            decrement: refund.amount,
          },
        },
      });
    }
  });
});

/* ====================================================== */
/* CONCURRENCY TESTS                                      */
/* ====================================================== */

describe("TokenWise — AI Budget Concurrency", () => {
  it("enforces the budget during concurrent reservations and settlements", async () => {
    await assertSameDay();

    // Attempt more reservations than the budget permits.
    const attempts = MAX_RESERVATIONS + 10;

    const results = await Promise.allSettled(
      Array.from(
        { length: attempts },
        () => reserve()
      )
    );

    const rejected = results.filter(
      (result) =>
        result.status === "rejected"
    );

    expect(rejected).toHaveLength(0);

    const accepted = results.flatMap(
      (result) =>
        result.status === "fulfilled" &&
        result.value !== null
          ? [result.value]
          : []
    );

    expect(accepted).toHaveLength(
      MAX_RESERVATIONS
    );

    expect(new Set(accepted).size).toBe(
      accepted.length
    );

    await assertSameDay();

    const expectedBalance =
      accepted.length * RESERVATION_MICROS;

    expect(await getBalance()).toBe(
      expectedBalance
    );

    expect(await getBalance())
      .toBeLessThanOrEqual(
        DAILY_LIMIT_MICROS
      );

    // Budget is exhausted for another full reservation.
    expect(await reserve()).toBeNull();

    const firstId = accepted[0]!;

    const actualCharge = 1000;

    // Concurrent duplicate settlements must refund once.
    await Promise.all(
      Array.from(
        { length: 10 },
        () => budget.settle(
          firstId,
          actualCharge
        )
      )
    );

    await assertSameDay();

    const expectedAfterSettlement =
      expectedBalance -
      RESERVATION_MICROS +
      actualCharge;

    expect(await getBalance()).toBe(
      expectedAfterSettlement
    );

    const stored =
      await prisma.aiIntakeReservation.findUniqueOrThrow({
        where: {
          id: firstId,
        },
      });

    expect(stored.settledMicros).toBe(
      actualCharge
    );

    // Refunded capacity should permit another reservation.
    const newReservation = await reserve();

    expect(newReservation).not.toBeNull();

    expect(await getBalance())
      .toBeLessThanOrEqual(
        DAILY_LIMIT_MICROS
      );

    // Invalid settlements cannot increase the budget.
    await expect(
      budget.settle(
        newReservation!,
        RESERVATION_MICROS + 1
      )
    ).rejects.toThrow();

    await expect(
      budget.settle(
        newReservation!,
        -100
      )
    ).rejects.toThrow();

    await assertSameDay();
  });
});