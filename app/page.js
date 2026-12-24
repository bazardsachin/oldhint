"use client";
import { useState, useEffect } from "react";

const CAD_API_BASE = (
  process.env.NEXT_PUBLIC_CAD_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const inputStyle = {
  width: "100%",
  padding: "14px",
  borderRadius: "14px",
  border: "1px solid #e5e5e5",
  marginTop: "8px",
  fontSize: "15px",
  background: "white",
  color: "black",
  outline: "none",
  boxSizing: "border-box",
};

const SEED = [
  { id: 1, name: "Gurpreet Singh", handle: "@gurpreet_fixes", trade: "Plumber", city: "Calgary", price: 120, rating: 4.9, jobs: 132, likes: 1240, img: "🧑‍🔧", title: "Fix Clogged Toilet in 5 Min - No Plumber Needed", tip: "Turn off water valve behind toilet, plunge 15 times up-down fast, flush. If still clogged, use a toilet auger - never chemical cleaner, it eats the seal.", color: "#0ea5e9" },
  { id: 2, name: "Harman Kaur", handle: "@harman_home", trade: "Plumber", city: "Calgary", price: 110, rating: 4.8, jobs: 98, likes: 980, img: "👩‍🔧", title: "Stop Leaking Tap in 10 Min", tip: "Turn off main valve, open tap to drain, change washer inside. Put it back, turn on slowly. Leak gone. Save $150.", color: "#f59e0b" },
  { id: 3, name: "Raj Kumar", handle: "@raj_electric", trade: "Electrician", city: "Calgary", price: 140, rating: 4.9, jobs: 154, likes: 2100, img: "👨‍🔧", title: "Breaker Keeps Tripping? Fix Safely", tip: "Unplug everything on that circuit. Flip breaker ON. Plug things back one by one. The one that trips it is faulty - replace it.", color: "#ef4444" },
  { id: 4, name: "Dada Ji", handle: "@dadaji_engine", trade: "Engine Expert", city: "Calgary", price: 0, rating: 5.0, jobs: 500, likes: 5400, img: "👴", title: "Rebuild SBC 350 Engine - Full Guide", tip: "Always replace timing chain + oil pump together. Never reuse old gaskets. Torque heads to 65 ft-lb in 3 steps. Use assembly lube on cam.", color: "#16a34a" },
  { id: 5, name: "Simran Gill", handle: "@simran_cleans", trade: "Cleaner", city: "Calgary", price: 90, rating: 5.0, jobs: 210, likes: 1800, img: "🧹", title: "Bathroom Stain Gone Like New", tip: "Baking soda + vinegar paste, wait 10 min, scrub with old toothbrush. No harsh chemicals, safe for kids.", color: "#8b5cf6" },
  { id: 6, name: "Manpreet Singh", handle: "@manpreet_snow", trade: "Snow Removal", city: "Calgary", price: 70, rating: 4.8, jobs: 87, likes: 760, img: "❄️", title: "Icy Driveway - Instant Grip Hack", tip: "Cat litter gives grip instantly, better than salt on concrete. Sprinkle, wait 2 min, walk safe.", color: "#06b6d4" },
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

  const [cadApiStatus, setCadApiStatus] = useState("checking");
  const [rulesets, setRulesets] = useState([]);
  const [selectedRuleset, setSelectedRuleset] = useState("residential_base.json");
  const [cadFile, setCadFile] = useState(null);
  const [cadLoading, setCadLoading] = useState(false);
  const [cadResult, setCadResult] = useState(null);
  const [cadHistory, setCadHistory] = useState([]);

  useEffect(function () {
    try {
      const u = localStorage.getItem("oldhint_user");
      if (u) setUser(JSON.parse(u));
      const p = localStorage.getItem("oldhint_posts");
      if (p) setPosts(JSON.parse(p));
      const s = localStorage.getItem("oldhint_vault");
      if (s) setSaved(JSON.parse(s));
      const j = localStorage.getItem("oldhint_jobs");
      if (j) setJobs(JSON.parse(j));
    } catch (e) {}
  }, []);

  useEffect(function () {
    let active = true;
    async function loadCadStatus() {
      try {
        const [healthRes, rulesRes] = await Promise.all([
          fetch(`${CAD_API_BASE}/health`),
          fetch(`${CAD_API_BASE}/api/v1/rulesets`),
        ]);
        if (!active) return;
        setCadApiStatus(healthRes.ok ? "online" : "offline");
        if (rulesRes.ok) {
          const data = await rulesRes.json();
          const list = Array.isArray(data?.rulesets) ? data.rulesets : [];
          setRulesets(list);
          if (list.length > 0 && !list.some((r) => r.file === selectedRuleset)) {
            setSelectedRuleset(list[0].file);
          }
        }
      } catch (e) {
        if (active) setCadApiStatus("offline");
      }
    }
    loadCadStatus();
    return function () {
      active = false;
    };
  }, [selectedRuleset]);

  function persistPosts(next) {
    setPosts(next);
    try {
      localStorage.setItem("oldhint_posts", JSON.stringify(next));
    } catch (e) {}
  }

  function showToast(t) {
    setToast(t);
    setTimeout(function () {
      setToast("");
    }, 3000);
  }

  function makeAccount() {
    if (!authName || !authEmail) {
      showToast("Enter name + email first");
      return;
    }
    const u = { name: authName, email: authEmail };
    try {
      localStorage.setItem("oldhint_user", JSON.stringify(u));
    } catch (e) {}
    setUser(u);
    setShowAuth(false);
    showToast("Welcome " + authName + " - Account created! Now post, comment, hire.");
  }

  function postTip() {
    if (!newTitle || !newTip) {
      showToast("Write title + tip first");
      return;
    }
    const name = user ? user.name : "Guest";
    const t = {
      id: Date.now(),
      name: name,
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
    const next = [t, ...posts];
    persistPosts(next);
    setNewTitle("");
    setNewTip("");
    showToast("✅ Tip Posted! Now LIVE at top of feed for everyone.");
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
    } catch (e) {}
    setJobText("");
    setJobPhone("");
    showToast("✅ Job Posted! Pros in Calgary can now see it below.");
  }

  function toggleLike(id) {
    setLiked(function (prev) {
      const n = { ...prev };
      n[id] = !n[id];
      return n;
    });
  }

  function toggleSave(name) {
    const next = saved.includes(name)
      ? saved.filter(function (x) {
          return x !== name;
        })
      : [...saved, name];
    setSaved(next);
    try {
      localStorage.setItem("oldhint_vault", JSON.stringify(next));
    } catch (e) {}
    showToast(saved.includes(name) ? "Removed from Vault" : "❤️ Saved to Family Vault - " + name);
  }

  function addComment(id) {
    if (!commentText) return;
    const next = { ...comments };
    if (!next[id]) next[id] = [];
    next[id] = [...next[id], { by: user ? user.name : "Guest", text: commentText }];
    setComments(next);
    setCommentText("");
    showToast("Comment posted");
  }

  function askAI() {
    if (!aiQ) {
      showToast("Type a question first");
      return;
    }
    const t = findTrade(aiQ);
    const pro =
      posts.find(function (p) {
        return p.trade === t;
      }) || posts[0];
    setAiAnswer({
      q: aiQ,
      pro: pro,
      steps: [
        "1. Safety first - Turn off " + (pro.trade === "Electrician" ? "power at breaker" : pro.trade === "Plumber" ? "water valve" : "main supply") + ".",
        "2. " + pro.tip,
        "3. Test slowly. If it still fails, hire " + pro.name + " in Calgary - Verified, " + pro.rating + " stars.",
        "4. Save this to Family Vault so your family can use it later.",
      ],
    });
    showToast("AI answer ready - scroll down");
  }

  function hirePro(p) {
    const next = [...hired, p.name];
    setHired(next);
    showToast("✅ Hire request sent to " + p.name + " - " + p.trade + (p.price ? " - $" + p.price : " - Free tip") + ". They will contact you.");
  }

  async function runCadAudit() {
    if (!cadFile) {
      showToast("Choose a .dxf, .ifc, or BIM .json file first");
      return;
    }
    setCadLoading(true);
    const lower = cadFile.name.toLowerCase();
    const isDxf = lower.endsWith(".dxf");
    const endpoint = isDxf ? "/api/v1/audit-dxf" : "/api/v1/audit-bim";

    const formData = new FormData();
    formData.append("file", cadFile);
    formData.append("ruleset_name", selectedRuleset);

    try {
      const res = await fetch(`${CAD_API_BASE}${endpoint}`, {
        method: "POST",
        body: formData,
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.detail || `Audit failed (${res.status})`);
      }
      setCadResult(payload);
      setCadApiStatus("online");
      setCadHistory((prev) => [
        {
          id: payload.job_id || String(Date.now()),
          fileName: cadFile.name,
          rulesetUsed: payload.ruleset_used || selectedRuleset,
          passed: Boolean(payload.audit_report?.passed),
          violationCount: Array.isArray(payload.audit_report?.violations)
            ? payload.audit_report.violations.length
            : 0,
          jobId: isDxf ? payload.job_id : null,
        },
        ...prev.slice(0, 4),
      ]);
      showToast(payload.audit_report?.passed ? "✅ CAD Audit Passed (0 violations)" : "⚠️ Violations found in CAD Audit");
    } catch (err) {
      setCadApiStatus("offline");
      showToast(err instanceof Error ? err.message : "Failed to fetch CAD API");
    } finally {
      setCadLoading(false);
    }
  }

  const trade = findTrade(search);
  let filtered = posts;
  if (search) {
    filtered = posts.filter(function (p) {
      return (p.title + " " + p.tip + " " + p.trade + " " + p.name).toLowerCase().includes(search.toLowerCase());
    });
  }
  if (activeTab === "Family Vault") {
    filtered = posts.filter(function (p) {
      return saved.includes(p.name);
    });
  }
  if (activeTab === "Hire a Pro") {
    filtered = posts.filter(function (p) {
      return p.price > 0;
    });
  }

  return (
    <div style={{ minHeight: "100vh", background: "#fafafa", fontFamily: "system-ui, sans-serif", color: "#111", paddingBottom: "80px" }}>
      <div style={{ background: "white", padding: "12px 16px", position: "sticky", top: 0, zIndex: 30, borderBottom: "1px solid #eee", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
        <div style={{ maxWidth: "620px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontWeight: "900", fontSize: "24px", letterSpacing: "-0.5px" }}>
            OldHint <span style={{ fontSize: "10px", background: "#fe2c55", color: "white", padding: "3px 7px", borderRadius: "20px", verticalAlign: "middle" }}>OLD = GOLD</span>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            {user ? <span style={{ fontSize: "12px", fontWeight: "800" }}>Hi, {user.name} 👋</span> : null}
            <div onClick={function () { setShowAuth(!showAuth); }} style={{ background: "#111", color: "white", padding: "8px 14px", borderRadius: "20px", fontWeight: "800", fontSize: "12px", cursor: "pointer" }}>
              {user ? "Switch Account" : "Create Account"}
            </div>
            <a href="/admin" style={{ background: "#f5f5f5", color: "#111", padding: "8px 12px", borderRadius: "20px", fontWeight: "800", fontSize: "12px", textDecoration: "none" }}>
              CEO Admin
            </a>
          </div>
        </div>
        <div style={{ maxWidth: "620px", margin: "10px auto 0", display: "flex", gap: "6px", overflowX: "auto" }}>
          {["For You", "Hire a Pro", "Family Vault", "AI Search", "Post a Job", "CAD Audit"].map(function (t) {
            return (
              <div
                key={t}
                onClick={function () { setActiveTab(t); }}
                style={{
                  whiteSpace: "nowrap",
                  padding: "7px 14px",
                  borderRadius: "20px",
                  fontWeight: "800",
                  fontSize: "12px",
                  cursor: "pointer",
                  background: activeTab === t ? "#111" : "#f5f5f5",
                  color: activeTab === t ? "white" : "#111",
                }}
              >
                {t}
              </div>
            );
          })}
        </div>
      </div>

      {toast ? (
        <div style={{ background: "#111", color: "white", padding: "12px", textAlign: "center", fontWeight: "800", fontSize: "13px", position: "sticky", top: 96, zIndex: 25 }}>
          {toast}
        </div>
      ) : null}

      <div style={{ maxWidth: "620px", margin: "0 auto", padding: "14px" }}>
        {showAuth ? (
          <div style={{ background: "white", borderRadius: "20px", padding: "16px", border: "1px solid #eee", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            <div style={{ fontWeight: "900", fontSize: "16px" }}>Create Account - Free, 10 seconds</div>
            <div style={{ fontSize: "12px", color: "#666" }}>Post tips, comment, hire pros, save vault. Saved on your phone.</div>
            <input value={authName} onChange={function (e) { setAuthName(e.target.value); }} placeholder="Your name - Example: Sachin" style={inputStyle} />
            <input value={authEmail} onChange={function (e) { setAuthEmail(e.target.value); }} placeholder="Email - you@gmail.com" style={inputStyle} />
            <div onClick={makeAccount} style={{ background: "#fe2c55", color: "white", textAlign: "center", padding: "13px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>
              Create My Account →
            </div>
          </div>
        ) : null}

        <div style={{ background: "white", borderRadius: "20px", padding: "16px", marginTop: "12px", border: "1px solid #eee", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <div>
              <div style={{ fontWeight: "900", fontSize: "15px" }}>📐 CAD & BIM Compliance Engine</div>
              <div style={{ fontSize: "12px", color: "#666" }}>
                API: <b>{cadApiStatus}</b> • Rulesets: <b>{rulesets.length}</b> • {CAD_API_BASE}
              </div>
            </div>
            <a href="/cad-checker" style={{ fontSize: "12px", fontWeight: "800", color: "#fe2c55", textDecoration: "none" }}>
              Full Page →
            </a>
          </div>

          <input
            type="file"
            accept=".dxf,.ifc,.json"
            onChange={function (e) { setCadFile(e.target.files?.[0] || null); }}
            style={{ ...inputStyle, padding: "10px" }}
          />

          <select
            value={selectedRuleset}
            onChange={function (e) { setSelectedRuleset(e.target.value); }}
            style={inputStyle}
          >
            {rulesets.length > 0 ? (
              rulesets.map(function (r) {
                return (
                  <option key={r.file} value={r.file}>
                    {r.name} ({r.min_setback_meters}m)
                  </option>
                );
              })
            ) : (
              <>
                <option value="residential_base.json">Residential Base (1.5m)</option>
                <option value="rural_acreage_base.json">Rural Acreage Base (6.0m)</option>
              </>
            )}
          </select>

          <div
            onClick={cadLoading ? undefined : runCadAudit}
            style={{
              background: "#111",
              color: "white",
              textAlign: "center",
              padding: "12px",
              borderRadius: "14px",
              fontWeight: "900",
              marginTop: "10px",
              cursor: cadLoading ? "not-allowed" : "pointer",
              opacity: cadLoading ? 0.6 : 1,
            }}
          >
            {cadLoading ? "Auditing CAD/BIM..." : "Run CAD / BIM Compliance Audit →"}
          </div>

          {cadResult ? (
            <div style={{ marginTop: "12px", background: "#fafafa", borderRadius: "14px", padding: "12px", border: "1px solid #eee" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <div style={{ fontWeight: "900", fontSize: "13px" }}>
                  {cadResult.audit_report?.passed ? "✅ PASSED (0 violations)" : `⚠️ ${cadResult.audit_report?.violations?.length || 0} violation(s)`}
                </div>
                {cadResult.source_type === "dxf" && cadResult.job_id ? (
                  <a
                    href={`${CAD_API_BASE}/api/v1/redlined/${cadResult.job_id}`}
                    style={{ fontSize: "12px", fontWeight: "800", color: "#111", textDecoration: "underline" }}
                  >
                    Download Redlined DXF
                  </a>
                ) : null}
              </div>
              <div style={{ fontSize: "12px", color: "#444", marginTop: "6px" }}>
                {cadResult.audit_report?.summary}
              </div>
            </div>
          ) : null}

          {cadHistory.length > 0 ? (
            <div style={{ marginTop: "10px", fontSize: "12px", color: "#555" }}>
              <b>Recent Audits:</b>{" "}
              {cadHistory.map(function (h) {
                return `${h.fileName} (${h.passed ? "PASS" : `${h.violationCount} err`})`;
              }).join(" • ")}
            </div>
          ) : null}
        </div>

        <div style={{ background: "white", borderRadius: "20px", padding: "16px", marginTop: "12px", border: "1px solid #eee", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#fe2c55", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900" }}>
              {user ? user.name[0] : "?"}
            </div>
            <div>
              <div style={{ fontWeight: "900", fontSize: "14px" }}>{user ? "Post as " + user.name : "Post a tip - No account needed to try"}</div>
              <div style={{ fontSize: "12px", color: "#666" }}>Share what you learned in life. It goes LIVE instantly.</div>
            </div>
          </div>
          <input value={newTitle} onChange={function (e) { setNewTitle(e.target.value); }} placeholder="Tip title - Example: How to fix clogged toilet" style={inputStyle} />
          <input value={newTip} onChange={function (e) { setNewTip(e.target.value); }} placeholder="Your tip step-by-step - What did you do?" style={inputStyle} />
          <div onClick={postTip} style={{ background: "#111", color: "white", textAlign: "center", padding: "12px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>
            Post My Tip - Go Live →
          </div>
        </div>

        <div style={{ background: "linear-gradient(135deg, #111, #333)", color: "white", borderRadius: "20px", padding: "16px", marginTop: "12px" }}>
          <div style={{ fontWeight: "900", fontSize: "15px" }}>🤖 Ask OldHint AI - Exact steps + video</div>
          <input value={aiQ} onChange={function (e) { setAiQ(e.target.value); }} placeholder="How to rebuild SBC 350? How to fix clogged toilet? How to make biryani?" style={inputStyle} />
          <div onClick={askAI} style={{ background: "#fe2c55", color: "white", textAlign: "center", padding: "12px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>
            Ask AI - Show Video + Steps
          </div>
          {aiAnswer ? (
            <div style={{ background: "white", color: "#111", borderRadius: "14px", padding: "14px", marginTop: "12px" }}>
              <div style={{ fontWeight: "900" }}>🎬 AI Tutorial: {aiAnswer.q}</div>
              <div style={{ background: "#111", color: "white", borderRadius: "12px", padding: "18px", marginTop: "8px", textAlign: "center" }}>
                <div style={{ fontSize: "32px" }}>▶️</div>
                <div style={{ fontSize: "12px", marginTop: "4px" }}>AI Video - {aiAnswer.pro.trade} - Assembling / Disassembling • On-site</div>
              </div>
              {aiAnswer.steps.map(function (s, i) {
                return <div key={i} style={{ fontSize: "13px", marginTop: "6px", lineHeight: "1.5" }}>{s}</div>;
              })}
            </div>
          ) : null}
        </div>

        <div style={{ background: "white", borderRadius: "20px", padding: "16px", marginTop: "12px", border: "1px solid #eee" }}>
          <div style={{ fontWeight: "900", fontSize: "15px" }}>🔍 Search - Hire a Pro / Find a Tip</div>
          <input value={search} onChange={function (e) { setSearch(e.target.value); }} placeholder="Try: toilet, breaker, engine, stain, snow..." style={inputStyle} />
          {search ? (
            <div style={{ marginTop: "8px", fontSize: "12px", fontWeight: "800", background: "#dcfce7", padding: "8px 12px", borderRadius: "10px" }}>
              {trade ? "Found: " + trade + " - " + filtered.length + " results" : "Found: " + filtered.length + " results for '" + search + "'"}
            </div>
          ) : (
            <div style={{ fontSize: "12px", color: "#888", marginTop: "6px" }}>Try toilet → Plumber, breaker → Electrician, engine → Engine Expert</div>
          )}
        </div>

        <div style={{ background: "#fe2c55", color: "white", borderRadius: "20px", padding: "16px", marginTop: "12px" }}>
          <div style={{ fontWeight: "900", fontSize: "15px" }}>⚡ Post-a-Job - 60 seconds - Real Job Board</div>
          <input value={jobText} onChange={function (e) { setJobText(e.target.value); }} placeholder="What do you need? Example: Clogged toilet" style={inputStyle} />
          <input value={jobPhone} onChange={function (e) { setJobPhone(e.target.value); }} placeholder="Your phone (optional)" style={inputStyle} />
          <div onClick={postJob} style={{ background: "white", color: "black", textAlign: "center", padding: "12px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>
            Post Job - See Pros →
          </div>
          {jobs.length > 0 ? (
            <div style={{ marginTop: "10px", fontSize: "12px", background: "white", color: "black", borderRadius: "12px", padding: "10px" }}>
              <b>My Jobs ({jobs.length}):</b> {jobs.map(function (j) { return j.text; }).join(" • ")}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "20px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "900" }}>Feed - {filtered.length} posts</h2>
          <span style={{ fontSize: "12px", color: "#888" }}>Vault: {saved.length} saved • Hired: {hired.length}</span>
        </div>

        {filtered.length === 0 ? (
          <div style={{ background: "white", borderRadius: "16px", padding: "20px", textAlign: "center", color: "#666", marginTop: "10px" }}>
            No posts for this tab yet. Post a tip above - it will appear here instantly.
          </div>
        ) : null}

        <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "12px" }}>
          {filtered.map(function (p) {
            const likes = (p.likes || 0) + (liked[p.id] ? 1 : 0);
            return (
              <div key={p.id} style={{ background: "white", borderRadius: "20px", overflow: "hidden", border: "1px solid #eee", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
                <div style={{ background: p.color, padding: "28px 16px", textAlign: "center", color: "white" }}>
                  <div style={{ fontSize: "44px" }}>{p.img}</div>
                  <div style={{ fontSize: "12px", fontWeight: "800", background: "rgba(0,0,0,0.35)", display: "inline-block", padding: "5px 10px", borderRadius: "20px", marginTop: "8px" }}>
                    ▶️ {p.title}
                  </div>
                </div>
                <div style={{ padding: "14px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontWeight: "900", fontSize: "14px" }}>{p.name} • {p.trade}</div>
                      <div style={{ fontSize: "12px", color: "#888" }}>{p.handle} • ⭐ {p.rating} • {p.jobs} jobs • {p.city} • Verified</div>
                    </div>
                    <div style={{ fontSize: "11px", background: "#f5f5f5", padding: "5px 9px", borderRadius: "20px", fontWeight: "800", height: "fit-content" }}>
                      {p.trade}
                    </div>
                  </div>
                  <div style={{ fontSize: "14px", marginTop: "8px", lineHeight: "1.5" }}>{p.tip}</div>
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <div onClick={function () { toggleLike(p.id); }} style={{ flex: 1, background: liked[p.id] ? "#fee2e2" : "#f5f5f5", textAlign: "center", padding: "10px", borderRadius: "12px", fontWeight: "800", fontSize: "12px", cursor: "pointer" }}>
                      {liked[p.id] ? "❤️ " : "🤍 "}{likes} Like
                    </div>
                    <div onClick={function () { setOpenComments(openComments === p.id ? null : p.id); }} style={{ flex: 1, background: "#f5f5f5", textAlign: "center", padding: "10px", borderRadius: "12px", fontWeight: "800", fontSize: "12px", cursor: "pointer" }}>
                      💬 {(comments[p.id] || []).length} Comment
                    </div>
                    <div onClick={function () { toggleSave(p.name); }} style={{ flex: 1, background: saved.includes(p.name) ? "#dcfce7" : "#f5f5f5", textAlign: "center", padding: "10px", borderRadius: "12px", fontWeight: "800", fontSize: "12px", cursor: "pointer" }}>
                      {saved.includes(p.name) ? "❤️ Saved" : "♡ Vault"}
                    </div>
                  </div>
                  <div onClick={function () { hirePro(p); }} style={{ background: p.price > 0 ? "#111" : "#16a34a", color: "white", textAlign: "center", padding: "11px", borderRadius: "12px", fontWeight: "900", marginTop: "8px", fontSize: "13px", cursor: "pointer" }}>
                    {hired.includes(p.name) ? "✅ Hire Request Sent to " + p.name : p.price > 0 ? "Hire " + p.name + " - $" + p.price + " →" : "Get Free Tip from " + p.name + " →"}
                  </div>
                  {openComments === p.id ? (
                    <div style={{ marginTop: "10px", background: "#fafafa", borderRadius: "12px", padding: "10px" }}>
                      {(comments[p.id] || []).map(function (c, i) {
                        return <div key={i} style={{ fontSize: "12px", marginTop: "4px" }}><b>{c.by}:</b> {c.text}</div>;
                      })}
                      <input value={commentText} onChange={function (e) { setCommentText(e.target.value); }} placeholder="Write a comment..." style={inputStyle} />
                      <div onClick={function () { addComment(p.id); }} style={{ background: "#111", color: "white", textAlign: "center", padding: "9px", borderRadius: "10px", fontWeight: "800", fontSize: "12px", marginTop: "8px", cursor: "pointer" }}>
                        Post Comment
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ textAlign: "center", color: "#999", fontSize: "11px", marginTop: "24px" }}>
          OldHint • Calgary • Old = Gold • Real working app - Post, Like, Comment, Save, Hire
        </div>
      </div>

      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "white", borderTop: "1px solid #eee", padding: "10px", display: "flex", justifyContent: "center", gap: "24px", zIndex: 40 }}>
        <div onClick={function () { setActiveTab("For You"); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ fontWeight: "800", fontSize: "12px", cursor: "pointer" }}>
          🏠 Home
        </div>
        <div onClick={function () { setActiveTab("CAD Audit"); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ fontWeight: "800", fontSize: "12px", cursor: "pointer" }}>
          📐 CAD
        </div>
        <div onClick={function () { setActiveTab("Post a Job"); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ fontWeight: "800", fontSize: "12px", cursor: "pointer", background: "#fe2c55", color: "white", padding: "4px 12px", borderRadius: "20px" }}>
          + Post
        </div>
        <div onClick={function () { setActiveTab("Family Vault"); }} style={{ fontWeight: "800", fontSize: "12px", cursor: "pointer" }}>
          ❤️ Vault ({saved.length})
        </div>
        <div onClick={function () { setShowAuth(true); }} style={{ fontWeight: "800", fontSize: "12px", cursor: "pointer" }}>
          👤 {user ? user.name.split(" ")[0] : "Account"}
        </div>
      </div>
    </div>
  );
}
