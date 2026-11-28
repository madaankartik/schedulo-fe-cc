import {
  downloadCsvTemplateFile,
  postCsvImportRequest,
  rowsToCsv,
} from "../lib/csv.js";

export function buildLocalSampleSubjectsCsv(classes = [], subjects = []) {
  const firstClass = classes[0] || "Class 9";
  const secondClass = classes[1] || null;
  const sub1 = subjects[0] || "English";
  const sub2 = subjects[1] || "Mathematics";
  const sub3 = subjects[2] || "Science";

  const rows = [
    ["subject", "class", "periods"],
    [sub1, firstClass, 5],
    [sub2, firstClass, 6],
    [sub3, firstClass, 5],
    ...(secondClass && secondClass !== firstClass
      ? [
          [sub1, secondClass, 5],
          [sub2, secondClass, 6],
        ]
      : []),
  ];
  return rowsToCsv(rows);
}

export function previewSubjectCsv({
  apiUrl,
  schoolId,
  token,
  csvText,
  mode = "merge",
  autoAddMissing = true,
  skipErrorRows = false,
}) {
  return postCsvImportRequest({
    url: `${apiUrl}/api/v1/schools/${schoolId}/subjects/import-csv/preview`,
    token,
    csvText,
    mode,
    autoAddMissing,
    skipErrorRows,
    fallbackError: "Could not preview subjects CSV file.",
  });
}

export function commitSubjectCsv({
  apiUrl,
  schoolId,
  token,
  csvText,
  mode = "merge",
  autoAddMissing = true,
  skipErrorRows = false,
}) {
  return postCsvImportRequest({
    url: `${apiUrl}/api/v1/schools/${schoolId}/subjects/import-csv`,
    token,
    csvText,
    mode,
    autoAddMissing,
    skipErrorRows,
    fallbackError: "Could not import subjects CSV file.",
  });
}

export function downloadSubjectCsvTemplate({
  apiUrl,
  schoolId,
  token,
  classes,
  subjects,
}) {
  return downloadCsvTemplateFile({
    url: schoolId ? `${apiUrl}/api/v1/schools/${schoolId}/subjects/import-template` : "",
    token,
    filename: "schedulo-subjects-template.csv",
    fallbackCsv: () => buildLocalSampleSubjectsCsv(classes, subjects),
  });
}
