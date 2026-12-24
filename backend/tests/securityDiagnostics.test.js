import test from "node:test";
import assert from "node:assert/strict";

import {
  createDiagnostic,
  extractDiagnosticLocation,
} from "../services/securityDiagnostics.service.js";

test("extractDiagnosticLocation extracts file/function/line", () => {
  const stack = [
    "Error: boom",
    "    at importNews (C:\\project\\backend\\scripts\\import-news.mjs:142:17)",
  ].join("\n");

  const location = extractDiagnosticLocation(stack);

  assert.equal(
    location.file,
    "C:/project/backend/scripts/import-news.mjs"
  );
  assert.equal(location.function, "importNews");
  assert.equal(location.line, 142);
  assert.equal(location.column, 17);
});

test("createDiagnostic keeps a stable error code", () => {
  const diagnostic = createDiagnostic({
    errorCode: "RSS_IMPORT_FAILED",
    message: "Importer failed",
    stage: "import",
  });

  assert.equal(diagnostic.errorCode, "RSS_IMPORT_FAILED");
  assert.equal(diagnostic.message, "Importer failed");
  assert.equal(diagnostic.stage, "import");
});
