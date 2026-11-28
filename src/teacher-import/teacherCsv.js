import {
  MAX_CSV_BYTES,
  downloadCsvTemplateFile,
  inspectCsvText,
  postCsvImportRequest,
  readCsvFile,
  rowsToCsv,
} from "../lib/csv.js";

export { MAX_CSV_BYTES, inspectCsvText, readCsvFile };

export function buildLocalSampleCsv(classes = [], sections = {}, subjects = []) {
  const firstClass = classes[0] || "Class 9";
  const secondClass = classes[1] || firstClass;
  const firstClassSections = sections[firstClass] || ["A"];
  const firstSec = firstClassSections[0] || "A";
  const secondSec =
    secondClass === firstClass && firstClassSections.length > 1
      ? firstClassSections[1]
      : sections[secondClass]?.[0] || "A";
  const sub1 = subjects[0] || "English";
  const sub2 = subjects[1] || "Mathematics";
  const sub3 = subjects[2] || "Science";

  const rows = [
    ["name", "email", "subject", "class", "section", "periods"],
    ["Aarav Sharma", "aarav@school.edu", sub1, firstClass, firstSec, 5],
    ...(secondClass !== firstClass || secondSec !== firstSec
      ? [["Aarav Sharma", "aarav@school.edu", sub1, secondClass, secondSec, 4]]
      : []),
    ["Priya Rao", "priya@school.edu", sub2, firstClass, firstSec, 5],
    ["Kabir Singh", "kabir@school.edu", sub3, secondClass, secondSec, 4],
  ];
  return rowsToCsv(rows);
}

export function previewTeacherCsv({
  apiUrl,
  schoolId,
  token,
  csvText,
  mode = "merge",
  autoAddMissing = true,
  skipErrorRows = false,
}) {
  return postCsvImportRequest({
    url: `${apiUrl}/api/v1/schools/${schoolId}/teachers/import-csv/preview`,
    token,
    csvText,
    mode,
    autoAddMissing,
    skipErrorRows,
    fallbackError: "Could not preview CSV file.",
  });
}

export function commitTeacherCsv({
  apiUrl,
  schoolId,
  token,
  csvText,
  mode = "merge",
  autoAddMissing = true,
  skipErrorRows = false,
}) {
  return postCsvImportRequest({
    url: `${apiUrl}/api/v1/schools/${schoolId}/teachers/import-csv`,
    token,
    csvText,
    mode,
    autoAddMissing,
    skipErrorRows,
    fallbackError: "Could not import CSV file.",
  });
}

export function downloadTeacherCsvTemplate({
  apiUrl,
  schoolId,
  token,
  classes,
  sections,
  subjects,
}) {
  return downloadCsvTemplateFile({
    url: schoolId ? `${apiUrl}/api/v1/schools/${schoolId}/teachers/import-template` : "",
    token,
    filename: "schedulo-teachers-template.csv",
    fallbackCsv: () => buildLocalSampleCsv(classes, sections, subjects),
  });
}
