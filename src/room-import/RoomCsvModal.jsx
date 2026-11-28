import React, { useState } from "react";
import { FileSpreadsheet, Upload, X } from "lucide-react";
import { API_URL } from "../lib/auth";
import {
  downloadCsvTemplateFile,
  postCsvImportRequest,
  readCsvFile,
  rowsToCsv,
} from "../lib/csv";
import "../teacher-import/teacher-import.css";

// The two files the Rooms page accepts. Each says what it is, which API path it
// uses, and how to summarise a preview.
export const ROOM_IMPORTS = {
  rooms: {
    path: "rooms",
    title: "Upload rooms CSV",
    description: "Add every classroom, lab and ground in one go.",
    columns: "name (required), type, seats",
    filename: "schedulo-rooms-template.csv",
    fallback: () =>
      rowsToCsv([
        ["name", "type", "seats"],
        ["Room 1", "classroom", 40],
        ["Science Lab", "science lab", 35],
        ["Sports Ground", "ground", ""],
      ]),
    stats: (stats) => [
      ["Rooms", stats.room_count],
      ["New", stats.new_rooms],
      ["Updated", stats.updated_rooms],
      ["Labs and grounds", stats.special_rooms],
      ["Row errors", stats.error_count],
    ],
    rows: (plan) =>
      (plan.rooms || []).map((room) => [
        room.name,
        `${room.type.replace("_", " ")}${room.capacity ? ` · ${room.capacity} seats` : ""}`,
      ]),
    count: (plan) => plan.rooms?.length || 0,
    noun: "room",
    replaceWarning: "Replace every current room with this file? Home rooms that no longer exist will be cleared.",
  },
  homeRooms: {
    path: "home-rooms",
    title: "Upload home rooms CSV",
    description: "Set each section's home room and student count in one go.",
    columns: "class (required), section, home_room, students",
    filename: "schedulo-home-rooms-template.csv",
    fallback: () =>
      rowsToCsv([
        ["class", "section", "home_room", "students"],
        ["Class 6", "A", "Room 1", 40],
        ["Class 6", "B", "Room 2", 38],
      ]),
    stats: (stats) => [
      ["Sections", stats.section_count],
      ["With a room", stats.with_room],
      ["With students", stats.with_students],
      ["Not in file", stats.missing_sections],
      ["Row errors", stats.error_count],
    ],
    rows: (plan) =>
      (plan.sections || []).map((row) => [
        row.section,
        `${row.homeRoom || "no room"}${row.students ? ` · ${row.students} students` : ""}`,
      ]),
    count: (plan) => plan.sections?.length || 0,
    noun: "section",
    replaceWarning: "Replace every section's home room and student count with this file?",
  },
};

export const downloadRoomCsvTemplate = ({ kind, schoolId, token }) => {
  const config = ROOM_IMPORTS[kind];
  return downloadCsvTemplateFile({
    url: schoolId ? `${API_URL}/api/v1/schools/${schoolId}/${config.path}/import-template` : "",
    token,
    filename: config.filename,
    fallbackCsv: config.fallback,
  });
};

export function RoomCsvModal({ kind, schoolId, session, onBeforeImport, onImported, onClose, notify }) {
  const config = ROOM_IMPORTS[kind];
  const [fileName, setFileName] = useState("");
  const [csvText, setCsvText] = useState("");
  const [plan, setPlan] = useState(null);
  const [mode, setMode] = useState("merge");
  const [skipErrors, setSkipErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const base = `${API_URL}/api/v1/schools/${schoolId}/${config.path}/import-csv`;
  const token = session?.access_token;

  const chooseFile = async (file) => {
    setError("");
    setPlan(null);
    try {
      const text = await readCsvFile(file);
      // The preview is checked against what is saved, so save first.
      const synced = await onBeforeImport?.();
      if (synced === false) throw new Error("Can't reach the server right now. Try again in a moment.");
      const preview = await postCsvImportRequest({
        url: `${base}/preview`,
        token,
        csvText: text,
        mode,
        fallbackError: "Could not read this CSV file.",
      });
      setFileName(file.name);
      setCsvText(text);
      setPlan(preview);
    } catch (problem) {
      setFileName("");
      setCsvText("");
      setError(problem.message);
    }
  };

  const confirmImport = async () => {
    if (!csvText || !plan || busy) return;
    if (mode === "replace" && !window.confirm(config.replaceWarning)) return;
    setBusy(true);
    setError("");
    try {
      const result = await postCsvImportRequest({
        url: base,
        token,
        csvText,
        mode,
        skipErrorRows: skipErrors,
        fallbackError: "Could not import this CSV file.",
      });
      onImported?.(result);
      notify?.(`Imported ${config.count(plan)} ${config.noun}${config.count(plan) === 1 ? "" : "s"} from CSV`);
      onClose?.();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  };

  const errors = plan?.errors || [];
  const warnings = plan?.warnings || [];
  const count = plan ? config.count(plan) : 0;
  const blocked = errors.length > 0 && !skipErrors;
  return (
    <div className="csv-modal-backdrop" onClick={onClose}>
      <div
        className="csv-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="room-csv-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="csv-modal-head">
          <div className="csv-modal-title">
            <div className="card-icon blue">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <h3 id="room-csv-title">{config.title}</h3>
              <p>{config.description}</p>
            </div>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close CSV uploader">
            <X size={18} />
          </button>
        </div>
        <div className="csv-modal-body">
          <div className="csv-format-guide">
            <div className="csv-format-head">
              <strong>{fileName || "Choose a CSV file"}</strong>
              <span>Columns: {config.columns}</span>
            </div>
            <div className="csv-dropzone-actions">
              <label className="secondary-button small">
                <Upload size={15} /> {fileName ? "Choose another file" : "Choose file"}
                <input
                  className="csv-file-input"
                  type="file"
                  accept=".csv,text/csv"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) chooseFile(file);
                  }}
                />
              </label>
              <button
                type="button"
                className="secondary-button small"
                onClick={() => downloadRoomCsvTemplate({ kind, schoolId, token })}
              >
                Download sample CSV
              </button>
            </div>
          </div>
          {error && <div className="csv-alert error">{error}</div>}
          {plan && (
            <>
              <div className="csv-stats-grid">
                {config.stats(plan.stats).map(([label, value]) => (
                  <div key={label} className={label === "Row errors" && value ? "" : "good"}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="csv-mode-group">
                <button type="button" className={mode === "merge" ? "active" : ""} onClick={() => setMode("merge")}>
                  <strong>Merge with existing</strong>
                  <span>Keep what is there and add or update matches from the file</span>
                </button>
                <button type="button" className={mode === "replace" ? "active" : ""} onClick={() => setMode("replace")}>
                  <strong>Replace current list</strong>
                  <span>Use only what is in this file</span>
                </button>
              </div>
              {errors.length > 0 && (
                <div className="csv-issues-panel error">
                  <strong>{errors.length} row{errors.length === 1 ? "" : "s"} cannot be imported</strong>
                  <ul>
                    {errors.slice(0, 8).map((issue) => (
                      <li key={issue.message}>{issue.message}</li>
                    ))}
                  </ul>
                  <label className="csv-checkbox-row warn">
                    <input type="checkbox" checked={skipErrors} onChange={(event) => setSkipErrors(event.target.checked)} />
                    Skip these rows and import the rest
                  </label>
                </div>
              )}
              {warnings.length > 0 && (
                <div className="csv-issues-panel warning">
                  <strong>Worth checking</strong>
                  <ul>
                    {warnings.slice(0, 8).map((issue) => (
                      <li key={issue.message}>{issue.message}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="csv-preview-wrap">
                <div className="csv-preview-list">
                  {config.rows(plan).slice(0, 40).map(([name, detail]) => (
                    <div className="csv-preview-row" key={name}>
                      <strong>{name}</strong>
                      <span className="csv-preview-email">{detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
        <div className="csv-modal-foot">
          <button type="button" className="ghost-button" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="primary-button"
            onClick={confirmImport}
            disabled={!plan || !count || blocked || busy}
          >
            {busy ? "Importing..." : `Import ${count} ${config.noun}${count === 1 ? "" : "s"}`}
          </button>
        </div>
      </div>
    </div>
  );
}
