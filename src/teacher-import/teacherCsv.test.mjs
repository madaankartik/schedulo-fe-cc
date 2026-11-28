import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_CSV_BYTES,
  buildLocalSampleCsv,
  commitTeacherCsv,
  inspectCsvText,
  previewTeacherCsv,
  readCsvFile,
} from "./teacherCsv.js";

test("inspectCsvText accepts BOM and counts non-empty lines", () => {
  const result = inspectCsvText("\uFEFFname,email\r\nAarav,aarav@school.edu\r\n\r\n");
  assert.equal(result.lineCount, 2);
  assert.equal(result.headerPreview, "name,email");
});

test("inspectCsvText rejects empty or header-only CSV", () => {
  assert.throws(() => inspectCsvText("   "), /empty/i);
  assert.throws(() => inspectCsvText("name,email\n"), /at least one data row/i);
});

test("buildLocalSampleCsv uses configured classes and subjects", () => {
  const csv = buildLocalSampleCsv(["Grade 6", "Grade 7"], { "Grade 6": ["B"] }, ["Physics", "Chemistry"]);
  assert.match(csv, /name,email,subject,class,section,periods/);
  assert.match(csv, /Physics,Grade 6,B,5/);
  assert.match(csv, /Chemistry,Grade 6,B,5/);

  const multiSecCsv = buildLocalSampleCsv(["Class 9"], { "Class 9": ["A", "B", "C"] }, ["English", "Mathematics"]);
  assert.match(multiSecCsv, /English,Class 9,A,5/);
  assert.match(multiSecCsv, /English,Class 9,B,4/);
});

test("readCsvFile validates extension and max file size", async () => {
  await assert.rejects(
    () =>
      readCsvFile({
        name: "teachers.xlsx",
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        size: 100,
        text: async () => "name,email\nA,a@b.com",
      }),
    /\.csv file/i,
  );

  await assert.rejects(
    () =>
      readCsvFile({
        name: "teachers.csv",
        type: "text/csv",
        size: MAX_CSV_BYTES + 1,
        text: async () => "name,email\nA,a@b.com",
      }),
    /2 MB or smaller/i,
  );

  const valid = await readCsvFile({
    name: "teachers.csv",
    type: "text/csv",
    size: 40,
    text: async () => "name,email\nAarav,aarav@school.edu",
  });
  assert.match(valid, /Aarav/);
});

test("previewTeacherCsv and commitTeacherCsv call backend endpoints cleanly", async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      json: async () => ({ status: "imported", stats: { teacher_count: 1 } }),
    };
  };

  try {
    await previewTeacherCsv({
      apiUrl: "http://localhost:8000",
      schoolId: 7,
      token: "jwt-token",
      csvText: "name,email\nAarav,a@b.com",
      mode: "merge",
      autoAddMissing: true,
    });
    await commitTeacherCsv({
      apiUrl: "http://localhost:8000",
      schoolId: 7,
      token: "jwt-token",
      csvText: "name,email\nAarav,a@b.com",
      mode: "replace",
      autoAddMissing: false,
      skipErrorRows: true,
    });

    assert.equal(calls.length, 2);
    assert.equal(calls[0].url, "http://localhost:8000/api/v1/schools/7/teachers/import-csv/preview");
    assert.equal(calls[1].url, "http://localhost:8000/api/v1/schools/7/teachers/import-csv");
    assert.equal(calls[1].options.headers.Authorization, "Bearer jwt-token");
    assert.deepEqual(JSON.parse(calls[1].options.body), {
      csv_text: "name,email\nAarav,a@b.com",
      mode: "replace",
      auto_add_missing: false,
      skip_error_rows: true,
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
