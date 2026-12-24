"use client";

import { useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const RULESETS = [
  { label: "Residential Base (1.5m setback)", value: "residential_base.json" },
  { label: "Rural Acreage Base (6.0m setback)", value: "rural_acreage_base.json" },
];

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "Family", href: "/family" },
  { label: "Family Vault", href: "/vault" },
  { label: "Search", href: "/search" },
  { label: "CEO Admin", href: "/admin" },
];

export default function CadCheckerPage() {
  const [file, setFile] = useState(null);
  const [rulesetName, setRulesetName] = useState("residential_base.json");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleAudit(e) {
    e.preventDefault();
    if (!file) {
      setError("Please select a .dxf, .ifc, or .json file first.");
      return;
    }

    const lowerName = (file.name || "").toLowerCase();
    if (lowerName.endsWith(".rvt")) {
      setResult(null);
      setError(
        "Native binary Revit (.rvt) files require Autodesk Revit/APS. Export your model to .ifc (File -> Export -> IFC) or a Revit JSON export, then upload that file here."
      );
      return;
    }

    const isDxf = lowerName.endsWith(".dxf");
    const isBim = lowerName.endsWith(".ifc") || lowerName.endsWith(".json");
    if (!isDxf && !isBim) {
      setResult(null);
      setError("Unsupported file type. Upload an AutoCAD .dxf or Revit export (.ifc / .json).");
      return;
    }

    const endpoint = isDxf
      ? `${API_BASE}/api/v1/audit-dxf`
      : `${API_BASE}/api/v1/audit-bim`;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const form = new FormData();
      form.append("file", file);
      form.append("ruleset_name", rulesetName);
      const res = await fetch(endpoint, {
        method: "POST",
        body: form,
      });
      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
      if (!res.ok) {
        throw new Error(data?.detail || `Audit request failed (HTTP ${res.status})`);
      }
      setResult(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Audit failed";
      if (msg === "Failed to fetch" || msg.includes("NetworkError")) {
        setError(
          `Could not reach the CAD/BIM compliance API at ${API_BASE}. Make sure the FastAPI backend is running locally (or set NEXT_PUBLIC_API_BASE_URL in Vercel).`
        );
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  const passed = result?.audit_report?.passed;
  const violations = result?.audit_report?.violations || [];

  return (
    <main style={{ maxWidth: 880, margin: "2rem auto", padding: "0 1rem", fontFamily: "system-ui, sans-serif", color: "#111" }}>
      <nav style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.25rem", fontSize: "0.9rem" }}>
        {NAV_LINKS.map((item) => (
          <a key={item.href} href={item.href} style={{ textDecoration: "none", fontWeight: 500, color: "#111" }}>
            {item.label}
          </a>
        ))}
      </nav>

      <h1 style={{ marginBottom: "0.25rem" }}>oldhint.com CAD &amp; BIM Compliance Checker</h1>
      <p style={{ marginTop: 0, color: "#555" }}>
        Upload an AutoCAD <code>.dxf</code> drawing or Revit export (<code>.ifc</code> / <code>.json</code>), pick a zoning/drafting ruleset, and inspect compliance findings or redlined output.
      </p>

      <form onSubmit={handleAudit} style={{ display: "grid", gap: "1rem", padding: "1.25rem", border: "1px solid #ddd", borderRadius: 12, background: "#fff" }}>
        <div>
          <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>
            Drawing / Model File (.dxf, .ifc, .json)
          </label>
          <input
            type="file"
            accept=".dxf,.ifc,.json,.rvt"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null);
              setError(null);
            }}
          />
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.8rem", color: "#666" }}>
            Using Revit? Export as <strong>.ifc</strong> (File &rarr; Export &rarr; IFC) or JSON before uploading.
          </p>
        </div>

        <div>
          <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Ruleset Preset</label>
          <select
            value={rulesetName}
            onChange={(e) => setRulesetName(e.target.value)}
            style={{ padding: "0.5rem", borderRadius: 6, border: "1px solid #ccc", minWidth: 280, background: "#fff", color: "#111" }}
          >
            {RULESETS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
          <button
            type="submit"
            disabled={loading}
            style={{ padding: "0.65rem 1.15rem", borderRadius: 8, background: "#111", color: "#fff", border: 0, cursor: "pointer", fontWeight: 600, opacity: loading ? 0.6 : 1 }}
          >
            {loading ? "Running Audit..." : "Run Compliance Audit"}
          </button>
          <span style={{ fontSize: "0.75rem", color: "#666" }}>
            API: {API_BASE}
          </span>
        </div>
      </form>

      {error && (
        <div style={{ color: "#991b1b", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "0.75rem 1rem", marginTop: "1rem", fontSize: "0.9rem" }}>
          {error}
        </div>
      )}

      {result && (
        <section style={{ marginTop: "1.5rem", padding: "1.25rem", border: "1px solid #ddd", borderRadius: 12, background: "#fff" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
            <h2 style={{ margin: 0 }}>Audit Result</h2>
            <span
              style={{
                padding: "0.25rem 0.65rem",
                borderRadius: 999,
                fontSize: "0.8rem",
                fontWeight: 700,
                background: passed ? "#dcfce7" : "#fee2e2",
                color: passed ? "#166534" : "#991b1b",
              }}
            >
              {passed ? "PASSED" : `FAILED (${violations.length})`}
            </span>
          </div>

          <p style={{ marginBottom: "0.5rem" }}><strong>{result.audit_report?.summary}</strong></p>
          <p style={{ marginTop: 0, fontSize: "0.85rem", color: "#555" }}>
            Source: <code>{result.source_type}</code> &bull; Ruleset used: <code>{result.ruleset_used}</code>
            {result.ruleset_fallback && (
              <span style={{ color: "#b45309", marginLeft: "0.5rem" }}>
                (requested ruleset not found — fell back to default)
              </span>
            )}
          </p>

          {result.bim_metadata && (
            <div style={{ fontSize: "0.85rem", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "0.65rem 0.85rem", marginBottom: "0.75rem" }}>
              <strong>BIM Summary:</strong> Unit: <code>{result.bim_metadata.length_unit || "N/A"}</code>
              {result.bim_metadata.entity_counts && (
                <span>
                  {" "}&bull; Entities: {Object.entries(result.bim_metadata.entity_counts).slice(0, 6).map(([k, v]) => `${k}(${v})`).join(", ")}
                </span>
              )}
            </div>
          )}

          {result.redlined_dxf_path && result.job_id && (
            <p>
              <a
                href={`${API_BASE}/api/v1/redlined/${result.job_id}`}
                target="_blank"
                rel="noreferrer"
                style={{ fontWeight: 600, color: "#1d4ed8" }}
              >
                Download Redlined DXF ({result.redline_layer || "REDLINE_FLAGS"})
              </a>
            </p>
          )}

          <pre style={{ background: "#f6f6f6", padding: "0.75rem", borderRadius: 6, overflowX: "auto", fontSize: "0.82rem" }}>
            {JSON.stringify(violations, null, 2)}
          </pre>
        </section>
      )}
    </main>
  );
}
