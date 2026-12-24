import path from "node:path";

const MAX_STACK_LENGTH = 12000;
const PROJECT_ROOT = process.cwd();

function truncate(value, max = MAX_STACK_LENGTH) {
  if (!value) return null;
  const text = String(value);
  return text.length > max ? `${text.slice(0, max)}\n...[truncated]` : text;
}

function normalizeFilePath(value) {
  if (!value) return null;

  let filePath = String(value).trim();

  if (filePath.startsWith("file:///")) {
    filePath = filePath.slice("file:///".length);
  }

  try {
    filePath = decodeURIComponent(filePath);
  } catch {
    // Keep the original value when decoding is not possible.
  }

  filePath = filePath.replaceAll("\\", "/");

  if (/^[A-Za-z]:\//.test(filePath)) {
    return filePath;
  }

  return filePath.startsWith("/") ? filePath : path.resolve(PROJECT_ROOT, filePath);
}

export function extractDiagnosticLocation(stack) {
  if (!stack) return null;

  for (const rawLine of String(stack).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const match = line.match(
      /^(?:at\s+)?(?:(.*?)\s+\()?(.*):(\d+):(\d+)\)?$/
    );

    if (!match) continue;

    const functionName = match[1]?.trim() || null;
    const fileCandidate = match[2]?.trim();

    if (!fileCandidate || /^https?:\/\//i.test(fileCandidate)) {
      continue;
    }

    const filePath = normalizeFilePath(fileCandidate);
    if (!filePath) continue;

    let relative = path.relative(PROJECT_ROOT, filePath).replaceAll("\\", "/");
    if (!relative || relative === "") {
      relative = filePath;
    }

    if (relative.startsWith("../") || path.isAbsolute(relative)) {
      relative = filePath;
    }

    return {
      file: relative,
      function: functionName,
      line: Number(match[3]),
      column: Number(match[4]),
    };
  }

  return null;
}

export function createDiagnostic({
  errorCode = "INTERNAL_ERROR",
  message,
  stack = null,
  stage = null,
  exitCode = null,
  signal = null,
  location = null,
  extra = {},
} = {}) {
  return {
    errorCode,
    message: String(message || "Unknown error"),
    stage,
    location: location || extractDiagnosticLocation(stack),
    exitCode,
    signal,
    stack: truncate(stack),
    ...extra,
  };
}

export function diagnosticFromError(
  error,
  fallbackCode = "INTERNAL_ERROR",
  stage = null
) {
  return createDiagnostic({
    errorCode:
      typeof error?.code === "string" && /^[A-Z0-9_.-]+$/.test(error.code)
        ? error.code
        : fallbackCode,
    message: error?.message || String(error || fallbackCode),
    stack: error?.stack || null,
    stage,
  });
}
