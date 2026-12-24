"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const CAD_API_BASE =
  process.env.NEXT_PUBLIC_CAD_API_URL || "http://localhost:8000";

const SEED = [
  { id: 1, name: "Gurpreet Singh", handle: "@gurpreet_fixes", trade: "Plumber", city: "Calgary", price: 120, rating: 4.9, jobs: 132, likes: 1240, img: "🧑‍🔧", title: "Fix Clogged Toilet in 5 Min - No Plumber Needed", tip: "Turn off water valve behind toilet, plunge 15 times up-down fast, flush. If still clogged, use a toilet auger - never chemical cleaner, it eats the seal.", color: "#0ea5e9" },
  { id: 2, name: "Harman Kaur", handle: "@harman_home", trade: "Plumber", city: "Calgary", price: 110, rating: 4.8, jobs: 98, likes: 980, img: "👩‍🔧", title: "Stop Leaking Tap in 10 Min", tip: "Turn off main valve, open tap to drain, change washer inside. Put it back, turn on slowly. Leak gone. Save $150.", color: "#f59e0b" },
  { id: 3, name: "Raj Kumar", handle: "@raj_electric", trade: "Electrician", city: "Calgary", price: 140, rating: 4.9, jobs: 154, likes: 2100, img: "👨‍🔧", title: "Breaker Keeps Tripping? Fix Safely", tip: "Unplug everything on that circuit. Flip breaker ON. Plug things back one by one. The one that trips it is faulty - replace it.", color: "#ef4444" },
  { id: 4, name: "Dada Ji", handle: "@dadaji_engine", trade: "Engine Expert", city: "Calgary", price: 0, rating: 5.0, jobs: 500, likes: 5400, img: "👴", title: "Rebuild SBC 350 Engine - Full Guide", tip: "Always replace timing chain + oil pump together. Never reuse old gaskets. Torque heads to 65 ft-lb in 3 steps. Use assembly lube on cam.", color: "#16a34a" },
  { id: 5, name: "Simran Gill", handle: "@simran_cleans", trade: "Cleaner", city: "Calgary", price: 90, rating: 5.0, jobs: 210, likes: 1800, img: "🧹", title: "Bathroom Stain Gone Like New", tip: "Baking soda + vinegar paste, wait 10 min, scrub with old toothbrush. No harsh chemicals, safe for kids.", color: "#8b5cf6" },
  { id: 6, name: "Manpreet Singh", handle: "@manpreet_snow", trade: "Snow Removal", city: "Calgary", price: 70, rating: 4.8, jobs: 87, likes: 760, img: "❄️", title: "Icy Driveway - Instant Grip Hack", tip: "Cat litter gives grip instantly, better than salt on concrete. Sprinkle, wait 2 min, walk safe.", color: "#06b6d4" },
];

const ROADMAP_ITEMS = [
  { id: "feed", title: "Core Feed & Family Vault", status: "done", detail: "Community tips, likes, comments, localStorage persistence" },
  { id: "rules", title: "Deterministic Rulesets", status: "done", detail: "Residential (1.5m) & Rural Acreage (6.0m) JSON rules" },
  { id: "redline", title: "DXF & BIM Redlining", status: "done", detail: "ezdxf / IFC-JSON parser + automated redline DXF export" },
  { id: "cadgen", title: "Command Floorplan / MEP / Logo Generator", status: "done", detail: "Plain-English to Arch/Struct/MEP/HVAC + SVG/DXF/IFC" },
  { id: "pipeline", title: "Admin Agent -> GitHub -> Vercel Pipeline", status: "next", detail: "Autonomous PRs, CI checks & production rollouts" },
];

const TABS = [
  "For You",
  "CAD Studio",
  "Compliance Audit",
  "Hire a Pro",
  "Post a Job",
  "AI Search",
  "Family Vault",
];

function findTrade(q) {
  const s = (q || "").toLowerCase();
  if (s.includes("toilet") || s.includes("clog") || s.includes("leak") || s.includes("pipe") || s.includes("tap") || s.includes("drain") || s.includes("water")) return "Plumber";
  if (s.includes("breaker") || s.includes("outlet") || s.includes("light") || s.includes("switch") || s.includes("wire") || s.includes("electric")) return "Electrician";
  if (s.includes("stain") || s.includes("clean") || s.includes("mop") || s.includes("bathroom")) return "Cleaner";
  if (s.includes("snow") || s.includes("ice") || s.includes("driveway")) return "Snow Removal";
  if (s.includes("engine") || s.includes("sbc") || s.includes("350") || s.includes("charger") || s.includes("car") || s.includes("rebuild") || s.includes("biryani") || s.includes("pickle")) return "Engine Expert";
  return "";
}

export default function Home() {
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [posts, setPosts] = useState(SEED);
  const [liked, setLiked] = useState({});
  const [saved, setSaved] = useState([]);
  const [comments, setComments] = useState({});
  const [commentText, setCommentText] = useState("");
  const [openComments, setOpenComments] = useState(null);
  const [search, setSearch] = useState("");
  const [aiQ, setAiQ] = useState("");
  const [aiAnswer, setAiAnswer] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const [newTip, setNewTip] = useState("");
  const [jobText, setJobText] = useState("");
  const [jobPhone, setJobPhone] = useState("");
  const [jobs, setJobs] = useState([]);
  const [toast, setToast] = useState("");
  const [activeTab, setActiveTab] = useState("For You");
  const [hired, setHired] = useState([]);

  // Backend & CAD Studio / Compliance state
  const [apiOnline, setApiOnline] = useState(null);
  const [quickCmd, setQuickCmd] = useState(
    "generate a layout of a 3 bedroom house where on main floor it will have living kitchen dining and a den with the family room and on upper level would have 3 bedrooms with 2 bath and a bonus room"
  );
  const [cadMode, setCadMode] = useState("floorplan");
  const [cadUnits, setCadUnits] = useState("imperial");
  const [cadRuleset, setCadRuleset] = useState("residential_base.json");
  const [cadLoading, setCadLoading] = useState(false);
  const [cadResult, setCadResult] = useState(null);

  // Compliance checker inline state
  const [auditFile, setAuditFile] = useState(null);
  const [auditRuleset, setAuditRuleset] = useState("residential_base.json");
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditResult, setAuditResult] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [railOpen, setRailOpen] = useState(false);

  useEffect(() => {
    try {
      const u = localStorage.getItem("oldhint_user");
      if (u) setUser(JSON.parse(u));
      const p = localStorage.getItem("oldhint_posts");
      if (p) setPosts(JSON.parse(p));
      const s = localStorage.getItem("oldhint_vault");
      if (s) setSaved(JSON.parse(s));
      const j = localStorage.getItem("oldhint_jobs");
      if (j) setJobs(JSON.parse(j));
    } catch {}

    fetch(`${CAD_API_BASE}/health`)
      .then((r) => setApiOnline(r.ok))
      .catch(() => setApiOnline(false));
  }, []);

  function persistPosts(next) {
    setPosts(next);
    try {
      localStorage.setItem("oldhint_posts", JSON.stringify(next));
    } catch {}
  }

  function showToast(t) {
    setToast(t);
    setTimeout(() => setToast(""), 3000);
  }

  function makeAccount() {
    if (!authName || !authEmail) {
      showToast("Enter name + email first");
      return;
    }
    const u = { name: authName, email: authEmail };
    try {
      localStorage.setItem("oldhint_user", JSON.stringify(u));
    } catch {}
    setUser(u);
    setShowAuth(false);
    showToast(`Welcome ${authName} - Account created!`);
  }

  function postTip() {
    if (!newTitle || !newTip) {
      showToast("Write title + tip first");
      return;
    }
    const name = user ? user.name : "Guest";
    const t = {
      id: Date.now(),
      name,
      handle: "@" + name.toLowerCase().replace(/ /g, "_"),
      trade: findTrade(newTitle + " " + newTip) || "Community Tip",
      city: "Calgary",
      price: 0,
      rating: 5.0,
      jobs: 1,
      likes: 0,
      img: "💡",
      title: newTitle,
      tip: newTip,
      color: "#fe2c55",
    };
    persistPosts([t, ...posts]);
    setNewTitle("");
    setNewTip("");
    showToast("Tip Posted! Now LIVE at top of feed.");
  }

  function postJob() {
    if (!jobText) {
      showToast("Write what you need first");
      return;
    }
    const j = {
      text: jobText,
      phone: jobPhone,
      time: new Date().toLocaleString(),
      by: user ? user.name : "Guest",
    };
    const next = [j, ...jobs];
    setJobs(next);
    try {
      localStorage.setItem("oldhint_jobs", JSON.stringify(next));
    } catch {}
    setJobText("");
    setJobPhone("");
    showToast("Job Posted! Pros in Calgary can see it.");
  }

  function toggleLike(id) {
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function toggleSave(name) {
    const next = saved.includes(name)
      ? saved.filter((x) => x !== name)
      : [...saved, name];
    setSaved(next);
    try {
      localStorage.setItem("oldhint_vault", JSON.stringify(next));
    } catch {}
    showToast(
      saved.includes(name) ? "Removed from Vault" : `Saved to Family Vault - ${name}`
    );
  }

  function addComment(id) {
    if (!commentText) return;
    setComments((prev) => ({
      ...prev,
      [id]: [...(prev[id] || []), { by: user ? user.name : "Guest", text: commentText }],
    }));
    setCommentText("");
    showToast("Comment posted");
  }

  function askAI() {
    if (!aiQ) {
      showToast("Type a question first");
      return;
    }
    const t = findTrade(aiQ);
    const pro = posts.find((p) => p.trade === t) || posts[0];
    setAiAnswer({
      q: aiQ,
      pro,
      steps: [
        `1. Safety first - Turn off ${
          pro.trade === "Electrician"
            ? "power at breaker"
            : pro.trade === "Plumber"
            ? "water valve"
            : "main supply"
        }.`,
        `2. ${pro.tip}`,
        `3. Test slowly. If it still fails, hire ${pro.name} in Calgary - Verified, ${pro.rating} stars.`,
        "4. Save this to Family Vault so your family can use it later.",
      ],
    });
    showToast("AI answer ready");
  }

  function hirePro(p) {
    setHired((prev) => [...prev, p.name]);
    showToast(`Hire request sent to ${p.name} (${p.trade})`);
  }

  async function runQuickCad(e) {
    if (e) e.preventDefault();
    if (!quickCmd.trim()) return;
    setActiveTab("CAD Studio");
    setCadLoading(true);
    try {
      const res = await fetch(`${CAD_API_BASE}/api/v1/generate-cad`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: quickCmd,
          mode: cadMode,
          ruleset_name: cadRuleset,
          units: cadUnits,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "CAD generation failed");
      setCadResult(data);
      setRecentLogs((prev) => [
        { type: "CAD", label: `${cadMode.toUpperCase()} (${data.job_id.slice(0, 8)})`, time: new Date().toLocaleTimeString() },
        ...prev.slice(0, 5),
      ]);
      showToast("CAD & BIM deliverables generated!");
    } catch (err) {
      showToast(err.message || "Backend unreachable");
    } finally {
      setCadLoading(false);
    }
  }

  async function runInlineAudit(e) {
    e.preventDefault();
    if (!auditFile) {
      showToast("Select a .dxf, .ifc, or .json file first");
      return;
    }
    const lower = (auditFile.name || "").toLowerCase();
    const isDxf = lower.endsWith(".dxf");
    const endpoint = isDxf
      ? `${CAD_API_BASE}/api/v1/audit-dxf`
      : `${CAD_API_BASE}/api/v1/audit-bim`;
    const formData = new FormData();
    formData.append("file", auditFile);
    formData.append("ruleset_name", auditRuleset);

    setAuditLoading(true);
    try {
      const res = await fetch(endpoint, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Audit failed");
      setAuditResult(data);
      setRecentLogs((prev) => [
        { type: "AUDIT", label: `${auditFile.name} (${data.audit_report?.passed ? "PASS" : "FAIL"})`, time: new Date().toLocaleTimeString() },
        ...prev.slice(0, 5),
      ]);
      showToast("Compliance audit complete!");
    } catch (err) {
      showToast(err.message || "Audit error");
    } finally {
      setAuditLoading(false);
    }
  }

  const trade = findTrade(search);
  let filtered = posts;
  if (search) {
    filtered = posts.filter((p) =>
      (p.title + " " + p.tip + " " + p.trade + " " + p.name)
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }
  if (activeTab === "Family Vault") {
    filtered = posts.filter((p) => saved.includes(p.name));
  }
  if (activeTab === "Hire a Pro") {
    filtered = posts.filter((p) => p.price > 0);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xl font-black tracking-tight text-white">
              OldHint
            </Link>
            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
              OLD = GOLD
            </span>
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                apiOnline === true
                  ? "bg-emerald-500/15 text-emerald-300"
                  : apiOnline === false
                  ? "bg-amber-500/15 text-amber-300"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiOnline === true
                    ? "bg-emerald-400"
                    : apiOnline === false
                    ? "bg-amber-400"
                    : "bg-slate-500"
                }`}
              />
              {apiOnline === true
                ? "CAD Engine Online"
                : apiOnline === false
                ? "CAD Engine Offline"
                : "Checking Engine..."}
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-4 text-xs font-semibold text-slate-300">
            <Link href="/cad-studio" className="hover:text-sky-400">
              CAD Studio
            </Link>
            <Link href="/cad-checker" className="hover:text-sky-400">
              Compliance Checker
            </Link>
            <Link href="/vault" className="hover:text-sky-400">
              Vault
            </Link>
            <Link href="/explore" className="hover:text-sky-400">
              Explore
            </Link>
            <Link href="/admin" className="hover:text-sky-400">
              CEO Admin
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {user && (
              <span className="hidden sm:inline text-xs font-semibold text-slate-300">
                Hi, {user.name}
              </span>
            )}
            <button
              onClick={() => setShowAuth(!showAuth)}
              className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-slate-200"
            >
              {user ? "Switch Account" : "Create Account"}
            </button>
          </div>
        </div>
      </header>

      {apiOnline === false && (
        <div className="border-b border-amber-500/30 bg-amber-950/40 px-4 py-2 text-center text-xs text-amber-200">
          CAD/BIM FastAPI backend is unreachable at <code className="font-mono">{CAD_API_BASE}</code>.
          Set <code className="font-mono">NEXT_PUBLIC_CAD_API_URL</code> or start uvicorn locally on port 8000.
        </div>
      )}

      {toast && (
        <div className="sticky top-14 z-20 bg-sky-600 px-4 py-2 text-center text-xs font-bold text-white">
          {toast}
        </div>
      )}

      {/* Hero + Quick Command Bar */}
      <section className="border-b border-slate-800/80 bg-gradient-to-b from-slate-900 to-slate-950 px-4 py-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                Trades, Family Wisdom &amp; Command-Driven CAD/BIM
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Generate multi-layer floorplans &amp; logos, audit DXF/IFC compliance, or share real-world trade tips.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/cad-studio"
                className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-500"
              >
                Open Full CAD Studio →
              </Link>
              <Link
                href="/cad-checker"
                className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                Upload DXF / IFC
              </Link>
            </div>
          </div>

          <form onSubmit={runQuickCad} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              value={quickCmd}
              onChange={(e) => setQuickCmd(e.target.value)}
              placeholder="Type a floorplan, MEP, or logo command..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={cadLoading}
              className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-500 disabled:opacity-50"
            >
              {cadLoading ? "Generating..." : "Generate CAD"}
            </button>
          </form>
        </div>
      </section>

      {/* Main 2-Column Desktop Grid */}
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left / Primary Column */}
          <div className="space-y-6 lg:col-span-8">
            {/* Workspace Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {TABS.map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    activeTab === t
                      ? "bg-white text-slate-950"
                      : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {showAuth && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                <h2 className="text-base font-bold text-white">
                  Create Account - Free, 10 seconds
                </h2>
                <p className="text-xs text-slate-400">
                  Post tips, comment, hire pros, save vault. Saved locally.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <input
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Your name"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="Email"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <button
                  onClick={makeAccount}
                  className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
                >
                  Create My Account →
                </button>
              </div>
            )}

            {/* CAD Studio Inline Tab */}
            {activeTab === "CAD Studio" && (
              <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-white">
                    Inline CAD &amp; BIM Generator
                  </h2>
                  <div className="flex gap-2">
                    <select
                      value={cadMode}
                      onChange={(e) => setCadMode(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
                    >
                      <option value="floorplan">Floorplan</option>
                      <option value="logo">Logo / Vector</option>
                    </select>
                    <select
                      value={cadUnits}
                      onChange={(e) => setCadUnits(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
                    >
                      <option value="imperial">Imperial</option>
                      <option value="metric">Metric</option>
                    </select>
                    <select
                      value={cadRuleset}
                      onChange={(e) => setCadRuleset(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
                    >
                      <option value="residential_base.json">Residential (1.5m)</option>
                      <option value="rural_acreage_base.json">Rural (6.0m)</option>
                    </select>
                  </div>
                </div>
                <p className="text-xs text-amber-300/90">
                  Schematic drafting aid only — requires licensed PE/Architect review before permit submission.
                </p>
                {cadResult ? (
                  <div className="space-y-3">
                    <div
                      className="overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-2"
                      dangerouslySetInnerHTML={{ __html: cadResult.svg_preview }}
                    />
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`${CAD_API_BASE}${cadResult.download_urls.dxf}`}
                        download
                        className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        Download DXF
                      </a>
                      <a
                        href={`${CAD_API_BASE}${cadResult.download_urls.ifc_json}`}
                        download
                        className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        Download IFC-JSON
                      </a>
                      <a
                        href={`${CAD_API_BASE}${cadResult.download_urls.svg}`}
                        download
                        className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        Download SVG
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
                    Use the Quick Command Bar above and click <strong>Generate CAD</strong> to preview SVG, DXF, and IFC-JSON.
                  </div>
                )}
              </div>
            )}

            {/* Compliance Audit Inline Tab */}
            {activeTab === "Compliance Audit" && (
              <form
                onSubmit={runInlineAudit}
                className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
              >
                <h2 className="text-base font-bold text-white">
                  Live CAD &amp; BIM Compliance Checker
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="file"
                    accept=".dxf,.ifc,.json"
                    onChange={(e) => setAuditFile(e.target.files?.[0] || null)}
                    className="rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-slate-300"
                  />
                  <select
                    value={auditRuleset}
                    onChange={(e) => setAuditRuleset(e.target.value)}
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200"
                  >
                    <option value="residential_base.json">Residential Base (1.5m setback)</option>
                    <option value="rural_acreage_base.json">Rural Acreage Base (6.0m setback)</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={auditLoading}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  {auditLoading ? "Auditing..." : "Run Compliance Audit"}
                </button>
                {auditResult && (
                  <div className="rounded-xl border border-slate-700 bg-slate-950 p-4 text-xs">
                    <div className="font-bold text-white">
                      {auditResult.audit_report?.passed ? "PASSED" : "VIOLATIONS FOUND"} —{" "}
                      {auditResult.audit_report?.summary}
                    </div>
                    {auditResult.redlined_dxf_path && (
                      <a
                        href={`${CAD_API_BASE}/api/v1/redlined/${auditResult.job_id}`}
                        download
                        className="mt-2 inline-block rounded-lg bg-sky-600 px-3 py-1.5 font-bold text-white"
                      >
                        Download Redlined DXF
                      </a>
                    )}
                  </div>
                )}
              </form>
            )}

            {/* AI Search Tab */}
            {activeTab === "AI Search" && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                <h2 className="text-base font-bold text-white">
                  Ask OldHint AI - Exact steps + video
                </h2>
                <div className="mt-2 flex gap-2">
                  <input
                    value={aiQ}
                    onChange={(e) => setAiQ(e.target.value)}
                    placeholder="How to rebuild SBC 350? How to fix clogged toilet?"
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <button
                    onClick={askAI}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    Ask AI
                  </button>
                </div>
                {aiAnswer && (
                  <div className="mt-4 rounded-xl bg-slate-950 p-4 text-xs text-slate-200">
                    <div className="font-bold text-white">AI Tutorial: {aiAnswer.q}</div>
                    {aiAnswer.steps.map((s, i) => (
                      <div key={i} className="mt-1.5">
                        {s}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Post a Job Tab */}
            {activeTab === "Post a Job" && (
              <div className="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-5">
                <h2 className="text-base font-bold text-white">
                  Post-a-Job - 60 seconds - Real Job Board
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <input
                    value={jobText}
                    onChange={(e) => setJobText(e.target.value)}
                    placeholder="What do you need? Example: Clogged toilet"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    value={jobPhone}
                    onChange={(e) => setJobPhone(e.target.value)}
                    placeholder="Your phone (optional)"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <button
                  onClick={postJob}
                  className="mt-3 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950"
                >
                  Post Job - See Pros →
                </button>
                {jobs.length > 0 && (
                  <div className="mt-3 rounded-xl bg-slate-950 p-3 text-xs text-slate-300">
                    <b>My Jobs ({jobs.length}):</b> {jobs.map((j) => j.text).join(" • ")}
                  </div>
                )}
              </div>
            )}

            {/* Quick Post Tip + Search */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="text-xs font-bold text-slate-300">
                  {user ? `Post as ${user.name}` : "Post a tip (no account needed)"}
                </div>
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Tip title..."
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <input
                  value={newTip}
                  onChange={(e) => setNewTip(e.target.value)}
                  placeholder="Step-by-step tip..."
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <button
                  onClick={postTip}
                  className="mt-2 w-full rounded-lg bg-white py-2 text-xs font-bold text-slate-950"
                >
                  Post My Tip →
                </button>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="text-xs font-bold text-slate-300">
                  Search - Hire a Pro / Find a Tip
                </div>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Try: toilet, breaker, engine, stain..."
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <div className="mt-2 text-[11px] text-slate-400">
                  {search
                    ? `${trade ? `Matched ${trade} — ` : ""}${filtered.length} results`
                    : `Vault: ${saved.length} saved • Hired: ${hired.length}`}
                </div>
              </div>
            </div>

            {/* Community Feed */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">
                  Feed ({filtered.length} posts)
                </h2>
                <span className="text-xs text-slate-400">
                  Vault: {saved.length} • Hired: {hired.length}
                </span>
              </div>
              {filtered.map((p) => {
                const likes = (p.likes || 0) + (liked[p.id] ? 1 : 0);
                return (
                  <article
                    key={p.id}
                    className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
                  >
                    <div
                      style={{ background: p.color }}
                      className="px-4 py-6 text-center text-white"
                    >
                      <div className="text-4xl">{p.img}</div>
                      <div className="mt-2 inline-block rounded-full bg-black/40 px-3 py-1 text-xs font-bold">
                        {p.title}
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-sm font-bold text-white">
                            {p.name} • {p.trade}
                          </div>
                          <div className="text-xs text-slate-400">
                            {p.handle} • {p.rating}★ • {p.jobs} jobs • {p.city}
                          </div>
                        </div>
                        <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                          {p.trade}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">
                        {p.tip}
                      </p>
                      <div className="mt-3 flex gap-2 text-xs font-bold">
                        <button
                          onClick={() => toggleLike(p.id)}
                          className={`flex-1 rounded-lg py-2 ${
                            liked[p.id]
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {liked[p.id] ? "❤️" : "🤍"} {likes}
                        </button>
                        <button
                          onClick={() =>
                            setOpenComments(openComments === p.id ? null : p.id)
                          }
                          className="flex-1 rounded-lg bg-slate-800 py-2 text-slate-300"
                        >
                          💬 {(comments[p.id] || []).length}
                        </button>
                        <button
                          onClick={() => toggleSave(p.name)}
                          className={`flex-1 rounded-lg py-2 ${
                            saved.includes(p.name)
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {saved.includes(p.name) ? "❤️ Saved" : "♡ Vault"}
                        </button>
                      </div>
                      <button
                        onClick={() => hirePro(p)}
                        className={`mt-2 w-full rounded-lg py-2 text-xs font-bold text-white ${
                          p.price > 0 ? "bg-sky-600 hover:bg-sky-500" : "bg-emerald-600 hover:bg-emerald-500"
                        }`}
                      >
                        {hired.includes(p.name)
                          ? `Hire Request Sent to ${p.name}`
                          : p.price > 0
                          ? `Hire ${p.name} - $${p.price} →`
                          : `Get Free Tip from ${p.name} →`}
                      </button>
                      {openComments === p.id && (
                        <div className="mt-3 rounded-xl bg-slate-950 p-3">
                          {(comments[p.id] || []).map((c, i) => (
                            <div key={i} className="text-xs text-slate-300">
                              <b>{c.by}:</b> {c.text}
                            </div>
                          ))}
                          <div className="mt-2 flex gap-2">
                            <input
                              value={commentText}
                              onChange={(e) => setCommentText(e.target.value)}
                              placeholder="Write a comment..."
                              className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                            />
                            <button
                              onClick={() => addComment(p.id)}
                              className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-slate-950"
                            >
                              Post
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right / Secondary Rail */}
          <aside className="space-y-4 lg:col-span-4">
            <button
              onClick={() => setRailOpen(!railOpen)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-left text-xs font-bold text-slate-300 lg:hidden"
            >
              {railOpen ? "Hide Engine & Roadmap ▲" : "Show Engine & Roadmap ▼"}
            </button>

            <div className={`${railOpen ? "block" : "hidden"} space-y-4 lg:block`}>
              {/* Live Engine Status */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <h3 className="text-sm font-bold text-white">Live Engine Status</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Endpoint: <code className="text-slate-300">{CAD_API_BASE}</code>
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                  <Link href="/cad-studio" className="rounded-md bg-slate-800 px-2.5 py-1 text-sky-300">
                    /cad-studio
                  </Link>
                  <Link href="/cad-checker" className="rounded-md bg-slate-800 px-2.5 py-1 text-emerald-300">
                    /cad-checker
                  </Link>
                  <Link href="/family" className="rounded-md bg-slate-800 px-2.5 py-1 text-slate-300">
                    /family
                  </Link>
                  <Link href="/hint" className="rounded-md bg-slate-800 px-2.5 py-1 text-slate-300">
                    /hint
                  </Link>
                  <Link href="/search" className="rounded-md bg-slate-800 px-2.5 py-1 text-slate-300">
                    /search
                  </Link>
                  <Link href="/super" className="rounded-md bg-slate-800 px-2.5 py-1 text-slate-300">
                    /super
                  </Link>
                </div>
              </div>

              {/* Recent Audits & Generated Files */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <h3 className="text-sm font-bold text-white">
                  Recent Audits &amp; Generated Files
                </h3>
                {recentLogs.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    No jobs run in this session yet.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {recentLogs.map((log, i) => (
                      <li key={i} className="flex justify-between text-slate-300">
                        <span>
                          <strong className="text-sky-400">{log.type}</strong> {log.label}
                        </span>
                        <span className="text-slate-500">{log.time}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Interactive Roadmap Checklist */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <h3 className="text-sm font-bold text-white">Platform Roadmap</h3>
                <ul className="mt-3 space-y-2.5">
                  {ROADMAP_ITEMS.map((item) => (
                    <li key={item.id} className="flex items-start gap-2.5 text-xs">
                      <span
                        className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          item.status === "done"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-sky-500/20 text-sky-300"
                        }`}
                      >
                        {item.status === "done" ? "✓" : "→"}
                      </span>
                      <div>
                        <div className="font-semibold text-slate-200">{item.title}</div>
                        <div className="text-[11px] text-slate-400">{item.detail}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Bottom Mobile Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-slate-800 bg-slate-950/95 py-2.5 backdrop-blur md:hidden">
        <button
          onClick={() => {
            setActiveTab("For You");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="text-[11px] font-bold text-slate-300"
        >
          🏠 Home
        </button>
        <Link href="/cad-studio" className="text-[11px] font-bold text-sky-400">
          📐 CAD Studio
        </Link>
        <button
          onClick={() => {
            setActiveTab("Post a Job");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold text-white"
        >
          + Post
        </button>
        <button
          onClick={() => setActiveTab("Family Vault")}
          className="text-[11px] font-bold text-slate-300"
        >
          ❤️ Vault ({saved.length})
        </button>
        <button
          onClick={() => setShowAuth(true)}
          className="text-[11px] font-bold text-slate-300"
        >
          👤 {user ? user.name.split(" ")[0] : "Account"}
        </button>
      </nav>
    </div>
  );
}
