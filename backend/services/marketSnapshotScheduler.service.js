import { getMarketData } from "./market.service.js";

const CHECK_INTERVAL_MS = 15 * 1000;

const SCHEDULE_MINUTES = [
  8 * 60,
  11 * 60,
  11 * 60 + 30,
  12 * 60,
  12 * 60 + 30,
  13 * 60,
  15 * 60,
  17 * 60,
  20 * 60,
  23 * 60,
];

let timer = null;
let lastAttemptKey = null;
let running = false;

const tehranClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tehran",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function getTehranTime() {
  const parts = Object.fromEntries(
    tehranClock.formatToParts(new Date())
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minute: Number(parts.hour) * 60 + Number(parts.minute),
    clock: `${parts.hour}:${parts.minute}`,
  };
}

async function checkSchedule() {
  if (running) return;

  const now = getTehranTime();

  if (!SCHEDULE_MINUTES.includes(now.minute)) return;

  const attemptKey = `${now.date}-${now.minute}`;

  if (lastAttemptKey === attemptKey) return;

  // Prevent duplicate calls within this process, including overlapping checks.
  lastAttemptKey = attemptKey;
  running = true;

  try {
    console.log(
      `[MARKET-SNAPSHOT] Scheduled refresh started at ${now.clock} Asia/Tehran`
    );

    const data = await getMarketData({ forceRefresh: true });

    if (!data?.available || data.stale) {
      console.warn(
        `[MARKET-SNAPSHOT] No fresh market data at ${now.clock}; no fresh snapshot is confirmed.`
      );
      return;
    }

    console.log(
      `[MARKET-SNAPSHOT] Market refresh completed at ${now.clock} Asia/Tehran`
    );
  } catch (error) {
    console.error(
      `[MARKET-SNAPSHOT] Scheduled refresh failed at ${now.clock}:`,
      error?.message || String(error)
    );
  } finally {
    running = false;
  }
}

export function startMarketSnapshotScheduler() {
  if (timer) {
    console.warn("[MARKET-SNAPSHOT] Scheduler is already running.");
    return;
  }

  console.log(
    "[MARKET-SNAPSHOT] Scheduler started. Timezone: Asia/Tehran. " +
    "Daily slots: 08:00, 11:00, 11:30, 12:00, 12:30, 13:00, 15:00, 17:00, 20:00, 23:00."
  );

  // Check immediately on startup, then check every 15 seconds.
  // Only an exact scheduled minute triggers a refresh.
  void checkSchedule();
  timer = setInterval(() => {
    void checkSchedule();
  }, CHECK_INTERVAL_MS);
}
