"use client";

import React, { useEffect, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export default function AdminAgentPage() {
  const [command, setCommand] = useState("");
  const [target, setTarget] = useState("cad-checker");
  const [jobs, setJobs] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  async function loadJobs() {
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/jobs`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch {
      // Keep current jobs if backend is unreachable
    }
  }

  useEffect(() => {
    loadJobs();
    const timer = setInterval(loadJobs, 2500);
    return () => clearInterval(timer);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!command.trim()) return;
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          command: command.trim(),
          target,
          ruleset_name: "residential_base.json",
        }),
      });
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      const created = await res.json();
      setJobs((prev) => [created, ...prev]);
      setCommand("");
      setMessage(`Queued job ${String(created.job_id || "").slice(0, 8)}...`);
      await loadJobs();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to send command");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">oldhint.com Admin Agent Console</h1>
        <p className="text-sm text-gray-600">
          Send commands to route tasks across your CAD checker, UI builder, and
          agent workflows.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border p-4 space-y-4 bg-white shadow-sm"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <label className="text-sm font-medium flex flex-col gap-1 sm:w-52">
            Target Agent
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="rounded border px-3 py-2 text-sm bg-white"
            >
              <option value="cad-checker">CAD Checker & Rules</option>
              <option value="website-ui">Website / UI Builder</option>
              <option value="general-agent">General Agent Task</option>
            </select>
          </label>

          <label className="text-sm font-medium flex flex-col gap-1 flex-1">
            Command Prompt
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="e.g., Check residential_base.json and prepare UI layout for DXF violations"
              className="rounded border px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-gray-500">
            API: {API_BASE}/api/v1/admin/command
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {submitting ? "Dispatching..." : "Run Command"}
          </button>
        </div>

        {message && <p className="text-sm text-blue-700">{message}</p>}
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Agent Job Queue & Results</h2>
        {jobs.length === 0 ? (
          <p className="text-sm text-gray-500">
            No commands dispatched yet. Enter a command above to start.
          </p>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div
                key={job.job_id}
                className="rounded-lg border p-4 bg-white space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-gray-100">
                    {job.target} • {job.status}
                  </span>
                  <span className="text-xs text-gray-400 font-mono">
                    {String(job.job_id || "").slice(0, 8)}
                  </span>
                </div>
                <p className="font-medium text-sm">{job.command}</p>
                {job.error && (
                  <p className="text-xs text-red-600">{job.error}</p>
                )}
                {job.output && (
                  <pre className="text-xs bg-gray-50 p-3 rounded overflow-x-auto">
                    {JSON.stringify(job.output, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
