import assert from "node:assert/strict";
import test from "node:test";
import {
  buildLocalSampleSubjectsCsv,
  commitSubjectCsv,
  previewSubjectCsv,
} from "./subjectCsv.js";

test("buildLocalSampleSubjectsCsv seeds configured classes and subjects", () => {
  const csv = buildLocalSampleSubjectsCsv(["Class 9", "Class 10"], ["English", "Physics"]);
  assert.match(csv, /subject,class,periods/);
  assert.match(csv, /English,Class 9,5/);
  assert.match(csv, /Physics,Class 9,6/);
  assert.match(csv, /Science,Class 9,5/);
  assert.match(csv, /English,Class 10,5/);
});

test("previewSubjectCsv and commitSubjectCsv call backend endpoints cleanly", async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      json: async () => ({ status: "imported", stats: { subject_count: 2 } }),
    };
  };

  try {
    await previewSubjectCsv({
      apiUrl: "http://localhost:8000",
      schoolId: 3,
      token: "jwt-token",
      csvText: "subject,class,periods\nEnglish,Class 9,5",
      mode: "merge",
      autoAddMissing: true,
    });
    await commitSubjectCsv({
      apiUrl: "http://localhost:8000",
      schoolId: 3,
      token: "jwt-token",
      csvText: "subject,class,periods\nEnglish,Class 9,5",
      mode: "replace",
      autoAddMissing: false,
      skipErrorRows: true,
    });

    assert.equal(calls.length, 2);
    assert.equal(calls[0].url, "http://localhost:8000/api/v1/schools/3/subjects/import-csv/preview");
    assert.equal(calls[1].url, "http://localhost:8000/api/v1/schools/3/subjects/import-csv");
    assert.equal(calls[1].options.headers.Authorization, "Bearer jwt-token");
    assert.deepEqual(JSON.parse(calls[1].options.body), {
      csv_text: "subject,class,periods\nEnglish,Class 9,5",
      mode: "replace",
      auto_add_missing: false,
      skip_error_rows: true,
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
