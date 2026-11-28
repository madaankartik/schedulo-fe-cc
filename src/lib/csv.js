export const MAX_CSV_BYTES = 2 * 1024 * 1024;

export function inspectCsvText(rawText) {
  const cleaned = String(rawText || "").replace(/^\uFEFF/, "");
  if (!cleaned.trim()) {
    throw new Error("The selected CSV file is empty.");
  }

  const lines = cleaned
    .split(/\r\n|\n|\r/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error("CSV must include a header row and at least one data row.");
  }

  return {
    lineCount: lines.length,
    headerPreview: lines[0],
  };
}

export async function readCsvFile(file) {
  if (!file) {
    throw new Error("Please choose a CSV file.");
  }
  const fileName = (file.name || "").toLowerCase();
  const mime = (file.type || "").toLowerCase();
  const looksLikeCsv =
    fileName.endsWith(".csv") ||
    mime === "text/csv" ||
    mime === "application/csv" ||
    mime === "application/vnd.ms-excel";

  if (!looksLikeCsv) {
    throw new Error("Please upload a .csv file.");
  }
  if (file.size > MAX_CSV_BYTES) {
    throw new Error("CSV file must be 2 MB or smaller.");
  }

  const text = await file.text();
  inspectCsvText(text);
  return text;
}

export const escapeCsvField = (value) => {
  const text = String(value ?? "");
  if (/[",\r\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
};

export const rowsToCsv = (rows) =>
  `${rows.map((row) => row.map(escapeCsvField).join(",")).join("\n")}\n`;

export const buildAuthHeaders = (token, extra = {}) => ({
  ...extra,
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export const extractApiError = (payload, fallback) => {
  if (!payload) return fallback;
  if (typeof payload.detail === "string") return payload.detail;
  if (Array.isArray(payload.detail) && payload.detail[0]?.msg) {
    return payload.detail[0].msg;
  }
  return fallback;
};

export async function postCsvImportRequest({
  url,
  token,
  csvText,
  mode = "merge",
  autoAddMissing = true,
  skipErrorRows = false,
  fallbackError,
}) {
  const response = await fetch(url, {
    method: "POST",
    headers: buildAuthHeaders(token, { "Content-Type": "application/json" }),
    body: JSON.stringify({
      csv_text: csvText,
      mode,
      auto_add_missing: autoAddMissing,
      skip_error_rows: skipErrorRows,
    }),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(extractApiError(payload, fallbackError));
  }
  return payload;
}

export async function downloadCsvTemplateFile({
  url,
  token,
  filename,
  fallbackCsv,
}) {
  let csvText = "";
  if (url) {
    try {
      const response = await fetch(url, { headers: buildAuthHeaders(token) });
      if (response.ok) {
        csvText = await response.text();
      }
    } catch {
      // Fall back to client-generated template when backend is offline.
    }
  }
  if (!csvText) {
    csvText = fallbackCsv();
  }

  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
}
