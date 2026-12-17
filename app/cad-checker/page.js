"use client";

import { useState } from "react";

const RULESETS = [
  { label: "Residential Base (1.5m setback)", value: "residential_base.json" },
  { label: "Rural Acreage Base (6.0m setback)", value: "rural_acreage_base.json" },
];

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Hire a Pro", href: "/hire-a-pro" },
  { label: "Family Vault", href: "/family-vault" },
  { label: "AI Search", href: "/ai-search" },
  { label: "Post a Job", href: "/post-a-job" },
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
      setError("Please select a .dxf file first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("ruleset_name", rulesetName);
      const res = await fetch("http://localhost:8000/api/v1/audit-dxf", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Audit request failed");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Audit failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 880, margin: "2rem auto", padding: "0 1rem", fontFamily: "system-ui, sans-serif" }}>
      <nav style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.25rem", fontSize: "0.9rem" }}>
        {NAV_LINKS.map((item) => (
          <a key={item.href} href={item.href} style={{ textDecoration: "none", fontWeight: 500 }}>
            {item.label}
          </a>
        ))}
      </nav>

      <h1 style={{ marginBottom: "0.25rem" }}>oldhint.com CAD Compliance Checker</h1>
      <p style={{ marginTop: 0, color: "#555" }}>
        Upload a DXF drawing, pick a zoning/drafting ruleset, and inspect compliance findings or redlined output.
      </p>

      <form onSubmit={handleAudit} style={{ display: "grid", gap: "1rem", padding: "1.25rem", border: "1px solid #ddd", borderRadius: 8 }}>
        <div>
          <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>DXF File (.dxf)</label>
          <input type="file" accept=".dxf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </div>

        <div>
          <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Ruleset Preset</label>
          <select
            value={rulesetName}
            onChange={(e) => setRulesetName(e.target.value)}
            style={{ padding: "0.5rem", borderRadius: 6, border: "1px solid #ccc", minWidth: 280 }}
          >
            {RULESETS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ padding: "0.65rem 1.1rem", borderRadius: 6, background: "#111", color: "#fff", border: 0, cursor: "pointer", width: "fit-content" }}
        >
          {loading ? "Running Audit..." : "Run CAD Audit"}
        </button>
      </form>

      {error && <p style={{ color: "#b91c1c", marginTop: "1rem" }}>{error}</p>}

      {result && (
        <section style={{ marginTop: "1.5rem", padding: "1.25rem", border: "1px solid #ddd", borderRadius: 8 }}>
          <h2 style={{ marginTop: 0 }}>Audit Result</h2>
          <p><strong>{result.audit_report?.summary}</strong></p>
          {result.job_id && (
            <p>
              <a href={`http://localhost:8000/api/v1/redlined/${result.job_id}`} target="_blank" rel="noreferrer">
                Download Redlined DXF
              </a>
            </p>
          )}
          <pre style={{ background: "#f6f6f6", padding: "0.75rem", borderRadius: 6, overflowX: "auto" }}>
            {JSON.stringify(result.audit_report?.violations || [], null, 2)}
          </pre>
        </section>
      )}
    </main>
  );
}
