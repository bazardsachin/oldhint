"use client";

import React, { useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_CAD_API_URL || "https://your-cad-api.onrender.com";

export default function CadCheckerPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function handleAudit(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!file) {
      setError("Choose a .dxf file first.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${API_BASE}/api/v1/audit-dxf`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`API returned status ${res.status}`);
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Audit failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8">
        <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
          OldHint B2B • CAD & BIM Compliance
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">
          AutoCAD & Revit Compliance Checker
        </h1>
        <p className="mt-2 text-gray-600">
          Deterministic geometry, layer, and setback checks paired with AI
          code auditing and redlined DXF output.
        </p>
      </div>

      <form
        onSubmit={handleAudit}
        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <label className="block text-sm font-medium text-gray-800">
          Upload Drawing (.dxf)
        </label>
        <input
          type="file"
          accept=".dxf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="mt-2 block w-full text-sm text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-black file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-gray-800"
        />
        <p className="mt-2 text-xs text-gray-500">
          Tip: Export .dwg or Revit plans to .dxf (or JSON/IFC) before running
          the DXF parser.
        </p>

        <button
          type="submit"
          disabled={loading}
          className="mt-5 rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {loading ? "Auditing Drawing..." : "Run Compliance Audit"}
        </button>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>

      {result && (
        <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Audit Report</h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                result.audit_report?.passed
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {result.audit_report?.passed ? "PASSED" : "ISSUES FOUND"}
            </span>
          </div>

          <p className="mt-3 text-sm text-gray-700">
            {result.audit_report?.summary || "Audit completed."}
          </p>

          <div className="mt-5 space-y-3">
            {(result.audit_report?.violations || []).map((v, i) => (
              <div
                key={i}
                className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm"
              >
                <div className="font-semibold">
                  [{v.severity}] {v.rule_id} — Handle: {v.entity_handle}
                </div>
                <p className="mt-1 text-gray-700">{v.description}</p>
                <p className="mt-1 text-xs text-gray-600">
                  Fix: {v.recommended_fix}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border p-5">
          <div className="text-sm font-semibold">Free Starter</div>
          <div className="mt-1 text-2xl font-bold">$0</div>
          <p className="mt-2 text-xs text-gray-600">
            3 DXF audits/mo + basic layer & annotation scan.
          </p>
        </div>
        <div className="rounded-xl border border-black p-5">
          <div className="text-sm font-semibold">Solo Drafter / Pro</div>
          <div className="mt-1 text-2xl font-bold">$49/mo</div>
          <p className="mt-2 text-xs text-gray-600">
            50 audits/mo + redlined DXF output & compliance summary.
          </p>
        </div>
        <div className="rounded-xl border p-5">
          <div className="text-sm font-semibold">Firm / Builder Team</div>
          <div className="mt-1 text-2xl font-bold">$199/mo</div>
          <p className="mt-2 text-xs text-gray-600">
            Unlimited audits, custom zoning rules, and Revit/CAD workflows.
          </p>
        </div>
      </section>
    </main>
  );
}
