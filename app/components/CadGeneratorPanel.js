"use client";

import { useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const DEFAULT_PROMPT =
  "generate a layout of a 3 bedroom house where on main floor it will have living kitchen dining and a den with the family room and on upper level would have 3 bedrooms with 2 bath and a bonus room";

const DISCIPLINES = [
  { key: "architectural", label: "Architectural" },
  { key: "structural", label: "Structural" },
  { key: "mep", label: "MEP" },
  { key: "hvac", label: "HVAC" },
  { key: "legends", label: "Legends" },
  { key: "logo", label: "Logo / SVG" },
];

export default function CadGeneratorPanel() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [mode, setMode] = useState("floorplan");
  const [units, setUnits] = useState("imperial");
  const [rulesetName, setRulesetName] = useState("residential_base.json");
  const [activeDisciplines, setActiveDisciplines] = useState({
    architectural: true,
    structural: true,
    mep: true,
    hvac: true,
    legends: true,
    logo: false,
  });
  const [loading, setLoading] = useState(false);
  const [auditing, setAuditing] = useState(false);
  const [result, setResult] = useState(null);
  const [auditResult, setAuditResult] = useState(null);
  const [error, setError] = useState(null);
  const [sheetTab, setSheetTab] = useState("all");
  const [zoom, setZoom] = useState(1);

  function toggleDiscipline(key) {
    if (key === "logo") {
      const nextLogo = !activeDisciplines.logo;
      setMode(nextLogo ? "logo" : "floorplan");
      setActiveDisciplines((prev) => ({ ...prev, logo: nextLogo }));
      return;
    }
    setActiveDisciplines((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleGenerate(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setAuditResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/generate-cad`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          mode,
          ruleset_name: rulesetName,
          units,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to generate CAD.");
      }
      setResult(data);
      if (data.audit_report) {
        setAuditResult(data.audit_report);
      }
    } catch (err) {
      setError(err.message || "Generation error.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendToAudit() {
    if (!result?.download_urls?.dxf) return;
    setAuditing(true);
    setError(null);
    try {
      const dxfRes = await fetch(`${API_BASE}${result.download_urls.dxf}`);
      if (!dxfRes.ok) throw new Error("Could not fetch generated DXF.");
      const blob = await dxfRes.blob();
      const formData = new FormData();
      formData.append("file", blob, `${result.job_id}_generated.dxf`);
      formData.append("ruleset_name", rulesetName);

      const auditRes = await fetch(`${API_BASE}/api/v1/audit-dxf`, {
        method: "POST",
        body: formData,
      });
      const auditData = await auditRes.json();
      if (!auditRes.ok) {
        throw new Error(auditData.detail || "Compliance audit failed.");
      }
      setAuditResult(auditData.audit_report);
    } catch (err) {
      setError(err.message || "Audit error.");
    } finally {
      setAuditing(false);
    }
  }

  const rooms = result?.spec_json?.schedules?.rooms || [];

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-200">
        <strong>Schematic Drafting Aid Disclaimer:</strong> Generated architectural,
        structural, MEP, and HVAC drawings are conceptual/schematic aids only and
        require licensed PE or Architect review and stamping before permit submission.
      </div>

      <form
        onSubmit={handleGenerate}
        className="space-y-4 rounded-xl border border-slate-700 bg-slate-900/70 p-5"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-200">
            Plain-English CAD / BIM Command
          </label>
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            placeholder="Describe your building floorplan or logo/vector emblem..."
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Mode
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="floorplan">Building / Floorplan</option>
              <option value="logo">Logo / Vector Signage</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Units
            </label>
            <div className="flex gap-2">
              {["imperial", "metric"].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnits(u)}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm capitalize ${
                    units === u
                      ? "border-sky-500 bg-sky-500/20 text-sky-300"
                      : "border-slate-700 bg-slate-950 text-slate-400"
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Compliance Ruleset
            </label>
            <select
              value={rulesetName}
              onChange={(e) => setRulesetName(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="residential_base.json">
                Residential Base (1.5m setback)
              </option>
              <option value="rural_acreage_base.json">
                Rural Acreage Base (6.0m setback)
              </option>
            </select>
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs font-medium text-slate-400">
            Discipline Layers
          </span>
          <div className="flex flex-wrap gap-2">
            {DISCIPLINES.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => toggleDiscipline(d.key)}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  activeDisciplines[d.key]
                    ? "border-sky-500 bg-sky-500/20 text-sky-300"
                    : "border-slate-700 bg-slate-950 text-slate-400"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
        >
          {loading ? "Generating CAD & BIM..." : "Generate CAD / BIM Deliverables"}
        </button>
      </form>

      {error && (
        <div className="rounded-lg border border-red-500/50 bg-red-950/40 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`${API_BASE}${result.download_urls.dxf}`}
              download
              className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700"
            >
              Download DXF
            </a>
            <a
              href={`${API_BASE}${result.download_urls.ifc_json}`}
              download
              className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700"
            >
              Download IFC-JSON
            </a>
            <a
              href={`${API_BASE}${result.download_urls.svg}`}
              download
              className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700"
            >
              Download SVG
            </a>
            <button
              type="button"
              onClick={handleSendToAudit}
              disabled={auditing}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {auditing ? "Auditing..." : "Send to Compliance Audit"}
            </button>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-950 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: "All Layers" },
                  { id: "arch", label: "A-101 Architectural" },
                  { id: "struct", label: "S-101 Structural" },
                  { id: "hvac", label: "M-101 HVAC" },
                  { id: "mep", label: "P-101/E-101 MEP" },
                  { id: "legend", label: "Legend & Schedules" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSheetTab(tab.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      sheetTab === tab.id
                        ? "bg-sky-600 text-white"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
                  className="rounded bg-slate-800 px-2 py-1 text-slate-200 hover:bg-slate-700"
                >
                  -
                </button>
                <span className="px-1 text-slate-400">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))}
                  className="rounded bg-slate-800 px-2 py-1 text-slate-200 hover:bg-slate-700"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="rounded bg-slate-800 px-2 py-1 text-slate-200 hover:bg-slate-700"
                >
                  Fit to Sheet
                </button>
              </div>
            </div>
            <style>{`
              ${sheetTab === "arch" ? "#layer-struct, #layer-hvac, #layer-mep { display: none; }" : ""}
              ${sheetTab === "struct" ? "#layer-hvac, #layer-mep { display: none; }" : ""}
              ${sheetTab === "hvac" ? "#layer-struct, #layer-mep { display: none; }" : ""}
              ${sheetTab === "mep" ? "#layer-struct, #layer-hvac { display: none; }" : ""}
              ${sheetTab === "legend" ? "#layer-arch, #layer-struct, #layer-hvac, #layer-mep, #layer-lot { display: none; }" : ""}
            `}</style>
            <div className="overflow-auto rounded-lg border border-slate-800">
              <div
                style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}
                dangerouslySetInnerHTML={{ __html: result.svg_preview }}
              />
            </div>
          </div>

          {rooms.length > 0 && (
            <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4">
              <h3 className="mb-3 text-sm font-semibold text-slate-200">
                Room & Area Schedule
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="border-b border-slate-700 text-slate-400">
                    <tr>
                      <th className="py-2 pr-4">Level</th>
                      <th className="py-2 pr-4">Room</th>
                      <th className="py-2 pr-4">Width</th>
                      <th className="py-2 pr-4">Depth</th>
                      <th className="py-2">Area</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rooms.map((r, i) => (
                      <tr key={i} className="border-b border-slate-800/60">
                        <td className="py-1.5 pr-4">{r.level}</td>
                        <td className="py-1.5 pr-4 font-medium text-slate-100">
                          {r.name}
                        </td>
                        <td className="py-1.5 pr-4">{r.width}</td>
                        <td className="py-1.5 pr-4">{r.depth}</td>
                        <td className="py-1.5">
                          {r.area_sqft} sq ft ({r.area_sqm} m²)
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {auditResult && (
            <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4">
              <div className="mb-2 flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    auditResult.passed
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-red-500/20 text-red-300"
                  }`}
                >
                  {auditResult.passed ? "COMPLIANCE PASSED" : "VIOLATIONS FOUND"}
                </span>
                <span className="text-xs text-slate-400">
                  {auditResult.summary}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
