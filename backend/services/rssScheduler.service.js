import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { recordSecurityEvent } from "./securityEvent.service.js";
import { createDiagnostic } from "./securityDiagnostics.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const importerPath = path.resolve(
  __dirname,
  "../scripts/run-import-news.mjs"
);

const intervalMs = Math.max(
  5 * 60 * 1000,
  Number(
    process.env.RSS_IMPORT_INTERVAL_MS ||
      60 * 60 * 1000
  )
);

const state = {
  service: "rss-scheduler",
  label: "RSS Scheduler",
  enabled: process.env.RSS_SCHEDULER_ENABLED !== "false",
  status: "stopped",
  running: false,
  intervalMs,
  lastStartAt: null,
  lastFinishAt: null,
  lastSuccessAt: null,
  lastErrorAt: null,
  consecutiveFailures: 0,
  currentIncidentId: null,
  lastError: null,
  currentTrigger: null,
};

let timer = null;
let childProcess = null;
let activeJobId = 0;
let activeCompletion = null;

function cloneState() {
  return JSON.parse(JSON.stringify(state));
}

function appendLimited(buffer, chunk) {
  const next = buffer + String(chunk || "");
  return next.length > 12000 ? next.slice(-12000) : next;
}

function startTimer() {
  if (timer || !state.enabled) return;

  timer = globalThis.setInterval(() => {
    void runImporter({ trigger: "scheduled" });
  }, intervalMs);

  timer.unref?.();
}

function clearTimer() {
  if (!timer) return;
  globalThis.clearInterval(timer);
  timer = null;
}

export function getRssSchedulerState() {
  return cloneState();
}

export function isRssSchedulerRunning() {
  return state.running;
}

export function runImporter({ trigger = "scheduled" } = {}) {
  if (!state.enabled) {
    state.status = "disabled";
    return cloneState();
  }

  if (state.running) {
    return cloneState();
  }

  state.running = true;
  state.status = "running";
  state.currentTrigger = trigger;
  state.lastStartAt = new Date().toISOString();
  state.lastError = null;

  console.log(
    `RSS scheduler: starting trigger=${trigger} at ${state.lastStartAt}`
  );

  let stdout = "";
  let stderr = "";

  const jobId = ++activeJobId;

  let resolveCompletion;
  let rejectCompletion;

  activeCompletion = new Promise((resolve, reject) => {
    resolveCompletion = resolve;
    rejectCompletion = reject;
  });

  const child = spawn(
    process.execPath,
    [importerPath],
    {
      cwd: path.resolve(__dirname, "../.."),
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    }
  );

  childProcess = child;

  child.stdout?.on("data", (chunk) => {
    stdout = appendLimited(stdout, chunk);
    process.stdout.write(chunk);
  });

  child.stderr?.on("data", (chunk) => {
    stderr = appendLimited(stderr, chunk);
    process.stderr.write(chunk);
  });

  child.on("error", async (error) => {
    if (jobId !== activeJobId || childProcess !== child) {
      return;
    }

    state.running = false;
    state.status = "failed";
    state.lastFinishAt = new Date().toISOString();
    state.lastErrorAt = state.lastFinishAt;
    state.consecutiveFailures += 1;
    state.currentTrigger = trigger;
    state.lastError = createDiagnostic({
      errorCode: "RSS_IMPORT_SPAWN_FAILED",
      message: error.message,
      stack: error.stack,
      stage: "spawn",
      extra: {
        trigger,
      },
    });

    childProcess = null;

    rejectCompletion?.(error);

    await recordSecurityEvent({
      eventType: "rss_import_failed",
      severity:
        state.consecutiveFailures >= 3 ? "critical" : "warning",
      actorType: "system",
      metadata: {
        service: state.service,
        trigger,
        stdout,
        stderr,
        state: cloneState(),
      },
    });
  });

  child.on("close", async (code, signal) => {
    if (jobId !== activeJobId || childProcess !== child) {
      return;
    }

    state.running = false;
    state.lastFinishAt = new Date().toISOString();
    childProcess = null;

    if (code === 0 && !signal) {
      state.status = "healthy";
      state.lastSuccessAt = state.lastFinishAt;
      state.consecutiveFailures = 0;
      state.lastError = null;
    } else {
      state.status = "failed";
      state.lastErrorAt = state.lastFinishAt;
      state.consecutiveFailures += 1;

      const stackLike =
        stderr ||
        stdout ||
        `RSS importer exited with code=${code ?? "null"} signal=${signal ?? "none"}`;

      state.lastError = createDiagnostic({
        errorCode: "RSS_IMPORT_FAILED",
        message: `RSS importer failed: code=${code ?? "null"} signal=${signal ?? "none"}`,
        stack: stackLike,
        stage: "import",
        exitCode: code,
        signal,
        extra: {
          trigger,
          stderr,
          stdout,
        },
      });

      await recordSecurityEvent({
        eventType: "rss_import_failed",
        severity:
          state.consecutiveFailures >= 3 ? "critical" : "warning",
        actorType: "system",
        metadata: {
          service: state.service,
          trigger,
          state: cloneState(),
        },
      });
    }

    console.log(
      `RSS scheduler: importer finished code=${code ?? "null"} signal=${signal ?? "none"} status=${state.status}`
    );

    if (code === 0 && !signal) {
      resolveCompletion?.(cloneState());
    } else {
      const failure = new Error(
        state.lastError?.message ||
          `RSS importer failed with code=${code ?? "null"}`
      );
      failure.code = state.lastError?.errorCode || "RSS_IMPORT_FAILED";
      failure.details = state.lastError;
      rejectCompletion?.(failure);
    }

    activeCompletion = null;
  });

  return activeCompletion;
}

export function startRssScheduler() {
  if (process.env.RSS_SCHEDULER_ENABLED === "false") {
    state.enabled = false;
    state.status = "disabled";
    console.log(
      "RSS scheduler: disabled by RSS_SCHEDULER_ENABLED=false"
    );
    return () => {};
  }

  state.enabled = true;
  console.log(
    `RSS scheduler: enabled, interval=${Math.round(
      intervalMs / 60000
    )} minutes`
  );

  void runImporter({ trigger: "startup" });
  startTimer();

  return stopRssScheduler;
}

export function stopRssScheduler() {
  clearTimer();
  activeJobId += 1;

  if (childProcess && state.running) {
    try {
      childProcess.kill();
    } catch {
      // Process may already be gone.
    }
  }

  childProcess = null;
  state.running = false;
  state.status = state.enabled ? "stopped" : "disabled";
}

export async function restartRssScheduler({ trigger = "manual" } = {}) {
  if (!state.enabled) {
    const error = new Error("RSS scheduler is disabled.");
    error.code = "RSS_SCHEDULER_DISABLED";
    throw error;
  }

  clearTimer();
  activeJobId += 1;

  if (childProcess && state.running) {
    try {
      childProcess.kill();
    } catch {
      // Ignore an already-terminated child.
    }
  }

  childProcess = null;
  state.running = false;
  state.status = "recovering";

  const completion = runImporter({ trigger });
  startTimer();

  return completion;
}
