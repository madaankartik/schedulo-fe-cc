import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  Upload,
  X,
} from "lucide-react";
import { API_URL } from "../lib/auth";
import { readCsvFile } from "../lib/csv";
import {
  commitSubjectCsv,
  downloadSubjectCsvTemplate,
  previewSubjectCsv,
} from "./subjectCsv";
import "../teacher-import/teacher-import.css";
import "./subject-import.css";

export function SubjectCsvModal({
  open,
  onClose,
  schoolId,
  session,
  classes,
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
      const nextPlan = await previewSubjectCsv({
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
        "Replace the current subject plan with this file? This cannot be undone.",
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
      const result = await commitSubjectCsv({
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
        `Imported ${result.stats?.subject_count || 0} subjects and ${result.stats?.allocation_count || 0} weekly frequency entries`,
      );
      resetState();
      onClose();
    } catch (importError) {
      setError(importError.message || "Could not import subjects CSV.");
    } finally {
      setImporting(false);
    }
  };

  const missingClasses = plan?.missing_classes || [];
  const hasErrors = (plan?.errors?.length || 0) > 0;
  const canSubmit =
    Boolean(plan) &&
    (plan?.subjects?.length || 0) > 0 &&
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
        aria-labelledby="subject-csv-modal-title"
      >
        <div className="csv-modal-head">
          <div className="csv-modal-title">
            <div className="card-icon blue">
              <BookOpen size={20} />
            </div>
            <div>
              <h3 id="subject-csv-modal-title">Upload subjects CSV</h3>
              <p>
                Import your subject library and weekly period counts per class in one step.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={handleClose}
            aria-label="Close subjects CSV uploader"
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
                Columns: <code>subject</code> (required), <code>class</code> (or <code>All classes</code>), <code>periods</code>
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
                  await downloadSubjectCsvTemplate({
                    apiUrl: API_URL,
                    schoolId,
                    token: session?.access_token,
                    classes,
                    subjects,
                  });
                  notify?.("Sample subjects CSV downloaded");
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
                <span>Omit class &amp; periods to add subjects only, or specify weekly counts per grade.</span>
              </div>
              <pre>{`subject,class,periods
English,Class 9,5
Mathematics,Class 9,6
Science,All classes,5`}</pre>
            </div>
          )}

          {loading && (
            <div className="csv-status-note">Parsing and validating subjects CSV…</div>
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
                  <span>Subjects</span>
                  <strong>{plan.stats.subject_count}</strong>
                </div>
                <div className="good">
                  <span>{mode === "replace" ? "Replacing" : "New"}</span>
                  <strong>
                    {mode === "replace"
                      ? plan.stats.existing_subjects
                      : plan.stats.new_subjects}
                  </strong>
                </div>
                <div>
                  <span>{mode === "replace" ? "Result" : "Existing"}</span>
                  <strong>
                    {mode === "replace"
                      ? plan.stats.subject_count
                      : plan.stats.updated_subjects}
                  </strong>
                </div>
                <div>
                  <span>Class frequencies</span>
                  <strong>{plan.stats.allocation_count}</strong>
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
                    <small>Keep existing subjects and add or update class frequencies</small>
                  </button>
                  <button
                    type="button"
                    className={mode === "replace" ? "active" : ""}
                    onClick={() => setMode("replace")}
                  >
                    <strong>Replace current list</strong>
                    <small>Overwrite existing subjects and class frequencies with this CSV</small>
                  </button>
                </div>

                {missingClasses.length > 0 && (
                  <label className="csv-checkbox-row">
                    <input
                      type="checkbox"
                      checked={autoAddMissing}
                      onChange={(event) => setAutoAddMissing(event.target.checked)}
                    />
                    <span>
                      <strong>Also add missing classes to setup</strong>
                      <small>
                        Classes: {missingClasses.join(", ")} (unchecked skips their frequency rows)
                      </small>
                    </span>
                  </label>
                )}

                {hasErrors && plan.subjects.length > 0 && (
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
                    {plan.warnings.slice(0, 6).map((item, idx) => (
                      <li key={`${item.row}-${idx}`}>{item.message}</li>
                    ))}
                  </ul>
                </div>
              )}

              {plan.preview_items?.length > 0 && (
                <div className="csv-preview-wrap">
                  <div className="csv-preview-head csv-subject-preview-grid">
                    <span>Subject</span>
                    <span>Weekly periods by class</span>
                  </div>
                  <div className="csv-preview-list">
                    {plan.preview_items.map((item) => (
                      <div
                        className="csv-preview-row csv-subject-preview-grid"
                        key={item.subject}
                      >
                        <div>
                          <strong>{item.subject}</strong>
                        </div>
                        <div className="csv-assignment-chips">
                          {item.allocations.length ? (
                            item.allocations.map((alloc) => (
                              <span key={`${item.subject}-${alloc.className}`}>
                                {alloc.className} · {alloc.periods}/wk
                              </span>
                            ))
                          ) : (
                            <em>Library subject only</em>
                          )}
                        </div>
                      </div>
                    ))}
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
                ? `Import ${plan.stats.subject_count} subject${plan.stats.subject_count === 1 ? "" : "s"}`
                : "Import subjects"}
          </button>
        </div>
      </div>
    </div>
  );
}
