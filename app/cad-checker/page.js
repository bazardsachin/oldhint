"use client";

import React, { useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export default function CadCheckerPage() {
  const [file, setFile] = useState(null);
  const [rulesetName, setRulesetName] = useState("residential_base.json");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  async function handleAudit(e) {
    e.preventDefault();
    if (!file) {
      setError("Please select a .dxf file first.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (rulesetName.trim()) {
        formData.append("ruleset_name", rulesetName.trim());
      }

      const res = await fetch(`${API_BASE}/api/v1/audit-dxf`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          typeof data?.detail === "string"
            ? data.detail
            : `Audit failed with status ${res.status}`
        );
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to audit DXF file");
    } finally {
      setLoading(false);
    }
  }

  const report = result?.audit_report || null;
  const violations = Array.isArray(report?.violations) ? report.violations : [];
  const downloadUrl =
    result?.job_id && result?.redlined_dxf_path
      ? `${API_BASE}/api/v1/redlined/${result.job_id}`
      : null;

  return (
    <main className="mx-auto max-w-4xl p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">oldhint.com CAD Compliance Checker</h1>
        <p className="text-sm text-gray-600">
          Upload a DXF drawing to run compliance checks and inspect violations
          and redlined output.
        </p>
      </div>

      <form
        onSubmit={handleAudit}
        className="rounded-lg border p-4 space-y-4 bg-white shadow-sm"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <label className="text-sm font-medium flex flex-col gap-1 flex-1">
            DXF File (.dxf)
            <input
              type="file"
              accept=".dxf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="rounded border px-3 py-2 text-sm bg-white"
            />
          </label>

          <label className="text-sm font-medium flex flex-col gap-1 sm:w-60">
            Ruleset Name
            <input
              type="text"
              value={rulesetName}
              onChange={(e) => setRulesetName(e.target.value)}
              className="rounded border px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-gray-500">
            Endpoint: {API_BASE}/api/v1/audit-dxf
          </span>
          <button
            type="submit"
            disabled={loading}
            className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "Auditing DXF..." : "Run CAD Audit"}
          </button>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>

      {result && (
        <section className="rounded-lg border p-4 bg-white space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Audit Result</h2>
            <span className="text-xs font-mono px-2 py-1 rounded bg-gray-100">
              Job: {String(result.job_id || "n/a")} • Passed:{" "}
              {String(report?.passed ?? "unknown")}
            </span>
          </div>

          {report?.summary && (
            <p className="text-sm text-gray-700">{report.summary}</p>
          )}

          {result.redlined_dxf_path && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded bg-gray-50 p-2.5">
              <span className="text-xs font-mono break-all text-gray-700">
                Redlined DXF: {result.redlined_dxf_path}
              </span>
              {downloadUrl && (
                <a
                  href={downloadUrl}
                  download={`${result.job_id}_redlined.dxf`}
                  className="shrink-0 rounded bg-black px-3 py-1.5 text-xs font-medium text-white"
                >
                  Download Redlined DXF
                </a>
              )}
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-sm font-semibold">
              Violations ({violations.length})
            </h3>
            {violations.length === 0 ? (
              <p className="text-sm text-gray-500">No violations reported.</p>
            ) : (
              <div className="space-y-2">
                {violations.map((v, idx) => (
                  <div
                    key={v.rule_id ? `${v.rule_id}-${idx}` : idx}
                    className="rounded border p-3 text-xs space-y-1 bg-gray-50"
                  >
                    <div className="font-semibold">
                      {v.rule_id || "RULE"} • Severity: {v.severity || "info"}
                    </div>
                    {v.description && <p>{v.description}</p>}
                    {v.recommended_fix && (
                      <p className="text-gray-700">
                        Fix: {v.recommended_fix}
                      </p>
                    )}
                    {(v.entity_handle || v.location_xy) && (
                      <p className="font-mono text-gray-500">
                        {v.entity_handle ? `Handle: ${v.entity_handle} ` : ""}
                        {v.location_xy
                          ? `Loc: ${JSON.stringify(v.location_xy)}`
                          : ""}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
