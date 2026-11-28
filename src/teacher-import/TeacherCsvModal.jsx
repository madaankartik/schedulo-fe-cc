import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
  X,
} from "lucide-react";
import { API_URL } from "../lib/auth";
import {
  commitTeacherCsv,
  downloadTeacherCsvTemplate,
  previewTeacherCsv,
  readCsvFile,
} from "./teacherCsv";
import "./teacher-import.css";

export function TeacherCsvModal({
  open,
  onClose,
  schoolId,
  session,
  classes,
  sections,
  subjects,
  onBeforeImport,
  onImported,
  notify,
}) {
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const [csvText, setCsvText] = useState("");
  const [mode, setMode] = useState("merge");
  const [autoAddMissing, setAutoAddMissing] = useState(true);
  const [skipErrorRows, setSkipErrorRows] = useState(false);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [plan, setPlan] = useState(null);

  const resetState = () => {
    setDragging(false);
    setFileName("");
    setCsvText("");
    setMode("merge");
    setAutoAddMissing(true);
    setSkipErrorRows(false);
    setLoading(false);
    setImporting(false);
    setError("");
    setPlan(null);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !importing) {
        resetState();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, importing, onClose]);

  const assignmentsByTeacher = useMemo(() => {
    const map = new Map();
    for (const item of plan?.assignments || []) {
      const list = map.get(item.teacher) || [];
      list.push(item);
      map.set(item.teacher, list);
    }
    return map;
  }, [plan]);

  if (!open) return null;

  const handleClose = () => {
    if (importing) return;
    resetState();
    onClose();
  };

  const runPreview = async (text, options = {}) => {
    if (!schoolId) {
      setError("Create your workspace organization before importing CSV data.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const synced = await onBeforeImport?.();
      if (synced === false) {
        throw new Error("Could not sync setup before reading CSV. Is the backend running?");
      }
      const nextPlan = await previewTeacherCsv({
        apiUrl: API_URL,
        schoolId,
        token: session?.access_token,
        csvText: text,
        mode: options.mode ?? mode,
        autoAddMissing: options.autoAddMissing ?? autoAddMissing,
        skipErrorRows: options.skipErrorRows ?? skipErrorRows,
      });
      setPlan(nextPlan);
      setSkipErrorRows(false);
    } catch (requestError) {
      setPlan(null);
      setError(requestError.message || "Could not parse the selected CSV file.");
    } finally {
      setLoading(false);
    }
  };

  const handleFile = async (file) => {
    if (!file) return;
    setError("");
    try {
      const text = await readCsvFile(file);
      setFileName(file.name);
      setCsvText(text);
      await runPreview(text);
    } catch (fileError) {
      setPlan(null);
      setFileName(file.name || "");
      setCsvText("");
      setError(fileError.message);
    }
  };

  const handleConfirmImport = async () => {
    if (
      mode === "replace" &&
      !window.confirm(
        "Replace every current teacher and teaching assignment with this file? This cannot be undone.",
      )
    ) {
      return;
    }
    if (!csvText || !plan || importing) return;
    setImporting(true);
    setError("");
    try {
      const synced = await onBeforeImport?.();
      if (synced === false) {
        throw new Error("Can't reach the server right now. Try again in a moment.");
      }
      const result = await commitTeacherCsv({
        apiUrl: API_URL,
        schoolId,
        token: session?.access_token,
        csvText,
        mode,
        autoAddMissing,
        skipErrorRows,
      });
      onImported?.(result);
      notify?.(
        `Imported ${result.stats?.teacher_count || 0} teachers and ${result.stats?.assignment_count || 0} assignments`,
      );
      resetState();
      onClose();
    } catch (importError) {
      setError(importError.message || "Could not import teacher CSV.");
    } finally {
      setImporting(false);
    }
  };

  const missingSubjects = plan?.missing_subjects || [];
  const missingClassNames = Object.entries(plan?.missing_classes || {}).flatMap(
    ([base, secs]) => (secs || ["A"]).map((sec) => `${base} ${sec}`),
  );
  const hasMissingSetup = missingSubjects.length > 0 || missingClassNames.length > 0;
  const hasErrors = (plan?.errors?.length || 0) > 0;
  const canSubmit =
    Boolean(plan) &&
    (plan?.teachers?.length || 0) > 0 &&
    (!hasErrors || skipErrorRows) &&
    !loading &&
    !importing;

  return (
    <div
      className="csv-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div
        className="csv-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="csv-modal-title"
      >
        <div className="csv-modal-head">
          <div className="csv-modal-title">
            <div className="card-icon blue">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <h3 id="csv-modal-title">Upload teachers CSV</h3>
              <p>
                Import teachers and optionally fill their subject, class, section, and weekly period assignments in one go.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={handleClose}
            aria-label="Close CSV uploader"
          >
            <X size={18} />
          </button>
        </div>

        <div className="csv-modal-body">
          <div
            className={`csv-dropzone ${dragging ? "dragging" : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              const file = event.dataTransfer?.files?.[0];
              if (file) handleFile(file);
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="csv-file-input"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) handleFile(file);
              }}
            />
            <Upload size={22} />
            <div>
              <strong>{fileName || "Drop a CSV file here or browse"}</strong>
              <span>
                Columns: <code>name</code> (required), <code>email</code>, <code>subject</code>, <code>class</code>, <code>section</code>, <code>periods</code>
              </span>
            </div>
            <div className="csv-dropzone-actions">
              <button
                type="button"
                className="secondary-button small"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading || importing}
              >
                <Upload size={14} /> {fileName ? "Choose another file" : "Choose CSV"}
              </button>
              <button
                type="button"
                className="secondary-button small"
                onClick={async () => {
                  await downloadTeacherCsvTemplate({
                    apiUrl: API_URL,
                    schoolId,
                    token: session?.access_token,
                    classes,
                    sections,
                    subjects,
                  });
                  notify?.("Sample CSV downloaded");
                }}
              >
                <Download size={14} /> Download sample CSV
              </button>
            </div>
          </div>

          {!plan && (
            <div className="csv-format-guide">
              <div className="csv-format-head">
                <strong>Expected CSV format (dummy example)</strong>
                <span>Repeat a teacher on multiple rows to assign multiple classes.</span>
              </div>
              <pre>{`name,email,subject,class,section,periods
Aarav Sharma,aarav@school.edu,English,Class 9,A,5
Priya Rao,priya@school.edu,Mathematics,Class 9,B,5`}</pre>
            </div>
          )}

          {loading && (
            <div className="csv-status-note">Parsing and validating CSV rows…</div>
          )}

          {error && (
            <div className="csv-alert error" role="alert">
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}

          {plan && (
            <>
              <div className="csv-stats-grid">
                <div>
                  <span>Teachers</span>
                  <strong>{plan.stats.teacher_count}</strong>
                </div>
                <div className="good">
                  <span>{mode === "replace" ? "Replacing" : "New"}</span>
                  <strong>
                    {mode === "replace"
                      ? plan.stats.existing_teachers
                      : plan.stats.new_teachers}
                  </strong>
                </div>
                <div>
                  <span>{mode === "replace" ? "Result" : "Updated"}</span>
                  <strong>
                    {mode === "replace"
                      ? plan.stats.teacher_count
                      : plan.stats.updated_teachers}
                  </strong>
                </div>
                <div>
                  <span>Assignments</span>
                  <strong>{plan.stats.assignment_count}</strong>
                </div>
                <div className={hasErrors ? "bad" : "good"}>
                  <span>Row errors</span>
                  <strong>{plan.stats.error_count}</strong>
                </div>
              </div>

              <div className="csv-options-box">
                <div className="csv-mode-group" role="group" aria-label="Import mode">
                  <button
                    type="button"
                    className={mode === "merge" ? "active" : ""}
                    onClick={() => setMode("merge")}
                  >
                    <strong>Merge with existing</strong>
                    <small>Keep existing staff and add or update matches from CSV</small>
                  </button>
                  <button
                    type="button"
                    className={mode === "replace" ? "active" : ""}
                    onClick={() => setMode("replace")}
                  >
                    <strong>Replace current list</strong>
                    <small>Overwrite existing teachers and assignments with this CSV</small>
                  </button>
                </div>

                {hasMissingSetup && (
                  <label className="csv-checkbox-row">
                    <input
                      type="checkbox"
                      checked={autoAddMissing}
                      onChange={(event) => setAutoAddMissing(event.target.checked)}
                    />
                    <span>
                      <strong>Also add missing subjects &amp; classes to setup</strong>
                      <small>
                        {[
                          missingSubjects.length
                            ? `Subjects: ${missingSubjects.join(", ")}`
                            : null,
                          missingClassNames.length
                            ? `Classes: ${missingClassNames.join(", ")}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </small>
                    </span>
                  </label>
                )}

                {hasErrors && plan.teachers.length > 0 && (
                  <label className="csv-checkbox-row warn">
                    <input
                      type="checkbox"
                      checked={skipErrorRows}
                      onChange={(event) => setSkipErrorRows(event.target.checked)}
                    />
                    <span>
                      <strong>Skip {plan.errors.length} invalid row(s) and import valid rows only</strong>
                      <small>Unchecked by default so you can fix CSV mistakes first.</small>
                    </span>
                  </label>
                )}
              </div>

              {hasErrors && (
                <div className="csv-issues-panel error">
                  <strong>
                    <AlertTriangle size={15} /> Rows needing attention ({plan.errors.length})
                  </strong>
                  <ul>
                    {plan.errors.slice(0, 8).map((item, idx) => (
                      <li key={`${item.row}-${idx}`}>{item.message}</li>
                    ))}
                  </ul>
                  {plan.errors.length > 8 && (
                    <small>+{plan.errors.length - 8} more errors</small>
                  )}
                </div>
              )}

              {plan.warnings?.length > 0 && (
                <div className="csv-issues-panel warning">
                  <strong>Warnings ({plan.warnings.length})</strong>
                  <ul>
                    {plan.warnings.slice(0, 5).map((item, idx) => (
                      <li key={`${item.row}-${idx}`}>{item.message}</li>
                    ))}
                  </ul>
                </div>
              )}

              {plan.teachers.length > 0 && (
                <div className="csv-preview-wrap">
                  <div className="csv-preview-head">
                    <span>Teacher</span>
                    <span>Email</span>
                    <span>Teaching assignments</span>
                  </div>
                  <div className="csv-preview-list">
                    {plan.teachers.map((teacher, idx) => {
                      const items = assignmentsByTeacher.get(teacher.name) || [];
                      return (
                        <div className="csv-preview-row" key={`${teacher.name}-${teacher.email || idx}`}>
                          <div>
                            <strong>{teacher.name}</strong>
                          </div>
                          <span className="csv-preview-email">
                            {teacher.email || "No email"}
                          </span>
                          <div className="csv-assignment-chips">
                            {items.length ? (
                              items.map((item) => (
                                <span key={`${item.subject}-${item.className}`}>
                                  {item.subject} · {item.className} · {item.periods}/wk
                                </span>
                              ))
                            ) : (
                              <em>No assignments in CSV</em>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="csv-modal-foot">
          <button
            type="button"
            className="ghost-button"
            onClick={handleClose}
            disabled={importing}
          >
            Cancel
          </button>
          <button
            type="button"
            className="primary-button"
            onClick={handleConfirmImport}
            disabled={!canSubmit}
          >
            {plan ? <CheckCircle2 size={16} /> : <Check size={16} />}
            {importing
              ? "Importing..."
              : plan
                ? `Import ${plan.stats.teacher_count} teacher${plan.stats.teacher_count === 1 ? "" : "s"}`
                : "Import teachers"}
          </button>
        </div>
      </div>
    </div>
  );
}
