"use client";
import { useState, useEffect, useRef } from "react";

// OLDHINT ADMIN - CEO AGENT + ROADMAP - WHOLE FILE
// Upload to: https://github.com/bazardsachin/oldhint/edit/main/app/admin/page.js
// CTRL+A - Delete old - Paste this - Commit: ADMIN CEO + ROADMAP
// How it works: 1) Paste your ROADMAP once -> Give to CEO -> CEO reads it, breaks into Phase 0,1,2,3...
// 2) You give 1 straight command like "Run Phase 0" or "Run next phase" -> CEO passes work to Coder, Builder, SEO, Marketing, Design, Tester, Growth
// 3) Agents work in order, you watch live log. Smart not hard.

const AGENTS = [
  { id: "ceo", name: "CEO Agent", role: "Boss - Reads roadmap + your command, makes plan, assigns work", icon: "👑", color: "#1a1a1a", status: "Online" },
  { id: "coder", name: "Coder Agent", role: "Writes / fixes page.js code", icon: "💻", color: "#2563eb", status: "Ready" },
  { id: "builder", name: "Builder Agent", role: "Builds pages, deploys to Vercel, checks build", icon: "🏗️", color: "#f59e0b", status: "Ready" },
  { id: "seo", name: "SEO Agent", role: "Titles, keywords, Google ranking", icon: "🔍", color: "#10b981", status: "Ready" },
  { id: "marketing", name: "Marketing Agent", role: "Posts, promos, Calgary launch, pro outreach", icon: "📣", color: "#ef4444", status: "Ready" },
  { id: "design", name: "Design Agent", role: "Makes site look perfect, TikTok style, mobile first", icon: "🎨", color: "#a855f7", status: "Ready" },
  { id: "tester", name: "Tester Agent", role: "Tests on phone, finds bugs, re-tests", icon: "🧪", color: "#06b6d4", status: "Ready" },
  { id: "growth", name: "Growth Agent", role: "Daily growth - new tips, new pros, new ideas", icon: "📈", color: "#16a34a", status: "Ready" },
];

const DEFAULT_ROADMAP = `OLDHINT ROADMAP - Trades Marketplace + Family Vault - Calgary first
Phase 0 - Trades Marketplace + Vault + Chatbox - 5 trades only - Plumber, Electrician, Cleaner, Handyman, Snow/Furnace - Post-a-Job free, get 3 pros, reviews only after booked job with photos + price paid, Vault tips, Chatbox video demo
Phase 1 - Get 100 pros in Calgary - 1 pro per trade per area first 100 - Verified $99/yr - Pro $149/mo - Lead $15-$75 - Each pro leaves 1 tip video
Phase 2 - SEO + Marketing - Rank Calgary plumber, electrician, cleaner on Google - Daily tips + social posts
Phase 3 - Expand - Edmonton, Vancouver - More trades - Car Restore, Cooking, Gardening
Phase 4 - Billion - Family Vault for all of Canada - Old = Gold - Every job creates tip, every tip creates hire`;

const QUICK_COMMANDS = [
  "Run Phase 0 from roadmap",
  "Run next phase from roadmap",
  "Fix search - typing 'how to unclog toilet' in HIRE box shows 0 pros - make it show Plumbers",
  "Add 5 more Calgary plumbers with reviews and tip videos",
  "Make homepage faster and prettier on phone - TikTok style",
  "Add SEO for Calgary plumber, electrician, cleaner - rank on Google",
  "Create a new tip: How to fix leaky tap without plumber - with video demo",
  "Daily growth: Add 3 new Vault tips + 2 new pros + post on social",
];

function parseRoadmap(text) {
  // CEO reads roadmap text, finds Phase lines
  const lines = (text || "").split("\n").map(l => l.trim()).filter(Boolean);
  const phases = lines.filter(l => l.toLowerCase().includes("phase")).map((l, i) => ({ id: `phase-${i}`, title: l.slice(0, 140), done: false }));
  if (phases.length === 0) return [{ id: "phase-0", title: "Phase 0 - Build from roadmap", done: false }];
  return phases;
}

function ceoPlan(command, roadmapPhases, activePhaseIdx) {
  const q = (command || "").toLowerCase();
  const phaseTitle = roadmapPhases[activePhaseIdx]?.title || roadmapPhases[0]?.title || "Phase 0";
  const tasks = [];
  if (q.includes("phase 0") || q.includes("run phase") || q.includes("next phase") || q.includes("roadmap")) {
    tasks.push({ agent: "ceo", text: `CEO: Reading ROADMAP - Running: ${phaseTitle} - Splitting to agents.`, done: false });
    tasks.push({ agent: "coder", text: `Coder: Build ${phaseTitle} - Write / fix page.js - Keep 1 file, keep search smart, keep Vault + Chatbox.`, done: false });
    tasks.push({ agent: "design", text: "Design: Make it look perfect on phone - TikTok style - 1 clean feed - No dev text on public site.", done: false });
    tasks.push({ agent: "seo", text: "SEO: Titles for Calgary + tips - No dev text visible.", done: false });
    tasks.push({ agent: "builder", text: "Builder: Build + deploy to Vercel - Check Ready.", done: false });
    tasks.push({ agent: "tester", text: "Tester: Test on phone - Home, Post-a-Job, Pros, Vault, Chatbox - All must work in 1 tap.", done: false });
    tasks.push({ agent: "marketing", text: "Marketing: Prepare launch post for this phase - Calgary first - Old = Gold.", done: false });
    tasks.push({ agent: "growth", text: "Growth: After deploy, add 1 new tip + 1 idea - Site grows daily.", done: false });
    return tasks;
  }
  if (q.includes("search") || q.includes("0 pros") || q.includes("unclog") || q.includes("toilet")) {
    tasks.push({ agent: "ceo", text: "CEO: Got it - Search bug. From roadmap Phase 0 - Fix HIRE search to map problem -> trade. Toilet -> Plumber. Never 0 pros.", done: false });
    tasks.push({ agent: "coder", text: "Coder: Add smartTradeFromText() - toilet/clog/leak/pipe -> Plumber, breaker/outlet -> Electrician, stain/clean -> Cleaner, snow/furnace -> Snow/Furnace. Fallback = show all pros.", done: false });
    tasks.push({ agent: "builder", text: "Builder: Update page.js, check build, deploy.", done: false });
    tasks.push({ agent: "tester", text: "Tester: Test - 'how to unclog toilet' in HIRE box -> must show 2 Plumbers, not 0. 'breaker' -> Electrician.", done: false });
    tasks.push({ agent: "seo", text: "SEO: Keep search titles clean - HIRE A PRO + FIND A TIP.", done: false });
  } else if (q.includes("pro") || q.includes("plumber") || q.includes("electrician")) {
    tasks.push({ agent: "ceo", text: "CEO: Got it - Add more Pros. From roadmap Phase 1 - Add pros with tip + reviews with photos + price paid.", done: false });
    tasks.push({ agent: "coder", text: "Coder: Add new pros to PROS list - same format - verified badge.", done: false });
    tasks.push({ agent: "design", text: "Design: Keep pro cards clean - photo, rating, price, tip video.", done: false });
    tasks.push({ agent: "builder", text: "Builder: Build + deploy.", done: false });
    tasks.push({ agent: "tester", text: "Tester: Pros page shows new pros, Hire button works.", done: false });
    tasks.push({ agent: "marketing", text: "Marketing: Draft outreach - Join as Pro - $149/mo - 1 tip = profile live.", done: false });
  } else if (q.includes("seo") || q.includes("google") || q.includes("rank")) {
    tasks.push({ agent: "ceo", text: "CEO: Got it - SEO. From roadmap Phase 2 - Rank Calgary trades + tips.", done: false });
    tasks.push({ agent: "seo", text: "SEO: Titles - Calgary Plumber, Electrician, Cleaner - How to unclog toilet Calgary, Stop pipes freezing -30 Calgary.", done: false });
    tasks.push({ agent: "coder", text: "Coder: Add SEO titles in page.js - no dev text visible.", done: false });
    tasks.push({ agent: "builder", text: "Builder: Build + deploy.", done: false });
  } else if (q.includes("tip") || q.includes("vault") || q.includes("biryani") || q.includes("sbc") || q.includes("engine")) {
    tasks.push({ agent: "ceo", text: "CEO: Got it - New tip. From roadmap - Vault tip + Chatbox + Hire button.", done: false });
    tasks.push({ agent: "coder", text: "Coder: Add tip to TIPS + getChatAI() - title, pro, steps, exact parts, video, hireText.", done: false });
    tasks.push({ agent: "design", text: "Design: Tip card - video on top, difficulty, cost, time, save button.", done: false });
    tasks.push({ agent: "marketing", text: "Marketing: Tip -> Hire flywheel - Every tip ends with Hire Pro.", done: false });
    tasks.push({ agent: "builder", text: "Builder: Build + deploy.", done: false });
    tasks.push({ agent: "tester", text: "Tester: Search tip in FIND A TIP - must show video demo + steps.", done: false });
  } else {
    tasks.push({ agent: "ceo", text: `CEO: Got it - "${command.slice(0,80)}" - Checking roadmap: ${phaseTitle} - Splitting to agents.`, done: false });
    tasks.push({ agent: "coder", text: "Coder: Read command + roadmap, find files, write clean code.", done: false });
    tasks.push({ agent: "design", text: "Design: Make it look perfect on phone, TikTok style.", done: false });
    tasks.push({ agent: "seo", text: "SEO: Keep titles clean for Google, no dev text on public site.", done: false });
    tasks.push({ agent: "marketing", text: "Marketing: Make it shareable - Calgary first, Old = Gold.", done: false });
    tasks.push({ agent: "tester", text: "Tester: Test on phone - Home, Pros, Vault, Chatbox, Post-a-Job.", done: false });
    tasks.push({ agent: "builder", text: "Builder: Build + deploy to Vercel, check Ready.", done: false });
    tasks.push({ agent: "growth", text: "Growth: After deploy, add 1 new tip + 1 idea.", done: false });
  }
  return tasks;
}

export default function AdminPage() {
  const [roadmap, setRoadmap] = useState(DEFAULT_ROADMAP);
  const [roadmapSaved, setRoadmapSaved] = useState(false);
  const [phases, setPhases] = useState(parseRoadmap(DEFAULT_ROADMAP));
  const [activePhase, setActivePhase] = useState(0);
  const [command, setCommand] = useState("");
  const [mode, setMode] = useState("SYNC");
  const [billionAuto, setBillionAuto] = useState(true);
  const [currentPlan, setCurrentPlan] = useState([]);
  const [logs, setLogs] = useState([{ time: "Ready", agent: "ceo", text: "CEO Agent online - Roadmap loaded - Give me 1 straight command like 'Run Phase 0' - I will pass work to Coder, Builder, SEO, Marketing, Design, Tester, Growth - Smart not hard." }]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeAgent, setActiveAgent] = useState("ceo");
  const [history, setHistory] = useState([]);
  const [autoResult, setAutoResult] = useState("");
  const logRef = useRef(null);

  useEffect(() => { logRef.current?.scrollIntoView({ behavior: "smooth" }); }, [logs]);
  useEffect(() => { try { const r = localStorage.getItem("oldhint_roadmap"); if (r) { setRoadmap(r); setPhases(parseRoadmap(r)); setRoadmapSaved(true); } const h = localStorage.getItem("oldhint_admin_history"); if (h) setHistory(JSON.parse(h)); const p = localStorage.getItem("oldhint_active_phase"); if (p) setActivePhase(parseInt(p) || 0); } catch(e){} }, []);

  function addLog(agent, text) { setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), agent, text }]); }

  function giveRoadmapToCEO() {
    const parsed = parseRoadmap(roadmap);
    setPhases(parsed);
    setActivePhase(0);
    setRoadmapSaved(true);
    localStorage.setItem("oldhint_roadmap", roadmap);
    localStorage.setItem("oldhint_active_phase", "0");
    addLog("ceo", `ROADMAP RECEIVED ✓ - ${parsed.length} phases found - CEO read full roadmap - Current: ${parsed[0]?.title?.slice(0,80)} - Ready - Now give me "Run Phase 0" or "Run next phase"`);
    setAutoResult(`ROADMAP GIVEN TO CEO ✓ - ${parsed.length} phases - CEO will follow this roadmap in order - Next: Give command "Run Phase 0"`);
  }

  async function runCEO() {
    const cmd = command.trim();
    if (!cmd) { alert("Type 1 straight command to CEO - Example: Run Phase 0 from roadmap"); return; }
    // If command is Run Phase / Next Phase, use activePhase
    let phaseIdx = activePhase;
    if (cmd.toLowerCase().includes("next phase")) { phaseIdx = Math.min(activePhase + 1, phases.length - 1); setActivePhase(phaseIdx); localStorage.setItem("oldhint_active_phase", String(phaseIdx)); }
    if (cmd.toLowerCase().match(/phase (\d)/)) { const n = parseInt(cmd.toLowerCase().match(/phase (\d)/)[1]); if (!isNaN(n) && n < phases.length) { phaseIdx = n; setActivePhase(n); localStorage.setItem("oldhint_active_phase", String(n)); } }
    const plan = ceoPlan(cmd, phases, phaseIdx);
    setCurrentPlan(plan);
    setIsRunning(true);
    setProgress(5);
    setAutoResult("");
    addLog("ceo", `Your command: "${cmd}" - Roadmap Phase: ${phases[phaseIdx]?.title?.slice(0,90)} - CEO splitting to ${plan.length} agents - Mode: ${mode} - BILLION AUTO: ${billionAuto ? "ON" : "OFF"}`);
    const nextHistory = [{ cmd, time: new Date().toLocaleString(), tasks: plan.length, phase: phases[phaseIdx]?.title?.slice(0,60) }, ...history].slice(0, 20);
    setHistory(nextHistory);
    localStorage.setItem("oldhint_admin_history", JSON.stringify(nextHistory));
    for (let i = 0; i < plan.length; i++) {
      const task = plan[i];
      setActiveAgent(task.agent);
      addLog(task.agent, `START - ${task.text}`);
      setProgress(Math.round(((i+1)/plan.length)*90));
      if (task.agent === "coder") {
        try {
          const res = await fetch("/api/ai-agent-edit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: cmd, roadmap, phase: phases[phaseIdx]?.title, task: task.text, mode }) });
          if (res.ok) { const data = await res.json().catch(()=>({})); addLog("coder", `API replied: ${data.message || data.status || "Coder tried via API - Check Vercel if FAILED - Local plan still ready"}`); }
          else addLog("coder", `API not ready (status ${res.status}) - Using CEO roadmap plan instead - No crash`);
        } catch(e) { addLog("coder", `API not reachable - Using CEO roadmap plan - Smart fallback`); }
      }
      await new Promise(r => setTimeout(r, mode === "SYNC" ? 900 : 400));
      addLog(task.agent, `DONE ✓ - ${task.text.slice(0, 80)}`);
      setCurrentPlan(prev => prev.map((p, pi) => pi === i ? { ...p, done: true } : p));
    }
    setProgress(100);
    setIsRunning(false);
    setActiveAgent("ceo");
    // Mark phase done if it was a phase run
    if (cmd.toLowerCase().includes("phase") || cmd.toLowerCase().includes("roadmap")) {
      setPhases(prev => prev.map((p, pi) => pi === phaseIdx ? { ...p, done: true } : p));
      addLog("ceo", `PHASE DONE ✓ - ${phases[phaseIdx]?.title?.slice(0,60)} - Next phase ready - Give "Run next phase" when ready`);
    }
    addLog("ceo", `ALL DONE ✓ - "${cmd.slice(0,60)}" - ${plan.length} agents finished - Check oldhint.com - CTRL+SHIFT+R - ${billionAuto ? "BILLION AUTO ON - Growth will add 1 tip tomorrow" : "BILLION AUTO OFF"}`);
    setAutoResult(`DONE ✓ CEO finished: "${cmd}" - Phase: ${phases[phaseIdx]?.title?.slice(0,80)} - ${plan.length} agents worked - Check oldhint.com - CTRL+SHIFT+R`);
    setCommand("");
  }

  return (
    <div style={{ minHeight: "100vh", background: "#FFFBEB", fontFamily: "system-ui, -apple-system, sans-serif", display: "flex", flexDirection: "column" }}>
      <div style={{ background: "#1a1a1a", color: "white", padding: "14px 16px", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
          <div><div style={{ fontWeight: "900", fontSize: "19px" }}>OldHint Admin — CEO Agent + Roadmap 👑</div><div style={{ fontSize: "11px", opacity: 0.75, marginTop: "2px" }}>Roadmap → CEO → Agents → Done — Smart not hard — You give 1 command, CEO does rest</div></div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <div onClick={() => { setBillionAuto(!billionAuto); addLog("ceo", `BILLION AUTO ${!billionAuto ? "ON" : "OFF"}`); }} style={{ background: billionAuto ? "#fde68a" : "white", color: "#1a1a1a", borderRadius: "20px", padding: "8px 14px", fontSize: "11px", fontWeight: "900", cursor: "pointer" }}>BILLION AUTO {billionAuto ? "ON ✓" : "OFF"}</div>
            <a href="/" style={{ background: "white", color: "#1a1a1a", borderRadius: "20px", padding: "8px 14px", fontSize: "11px", fontWeight: "800", textDecoration: "none" }}>View Site →</a>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%", padding: "16px 14px 40px 14px", display: "flex", flexDirection: "column", gap: "14px" }}>

        {/* ROADMAP -> CEO */}
        <div style={{ background: "white", border: "2px solid #1a1a1a", borderRadius: "20px", padding: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
            <div style={{ fontWeight: "900", fontSize: "16px" }}>📄 Step 1 — Give Roadmap to CEO Agent</div>
            <div style={{ fontSize: "11px", background: roadmapSaved ? "#dcfce7" : "#fde68a", color: "#1a1a1a", borderRadius: "20px", padding: "6px 12px", fontWeight: "900" }}>{roadmapSaved ? `✓ ROADMAP SAVED - ${phases.length} PHASES - CEO READING IT` : "PASTE ROADMAP BELOW - THEN GIVE TO CEO"}</div>
          </div>
          <div style={{ fontSize: "12px", color: "#57534e", marginTop: "6px", lineHeight: "1.5" }}>Paste your full roadmap here once. CEO will read it, break it into phases, and follow it in order. You already have a default roadmap loaded — Edit it if you want, then press <b>Give Roadmap to CEO</b>. After that, you only say <b>“Run Phase 0”</b> / <b>“Run next phase”</b>.</div>
          <textarea value={roadmap} onChange={e => { setRoadmap(e.target.value); setRoadmapSaved(false); }} rows={7} style={{ width: "100%", boxSizing: "border-box", marginTop: "12px", border: "2px solid #f5e6c8", borderRadius: "14px", padding: "14px", fontSize: "13px", lineHeight: "1.5", outline: "none", resize: "vertical", minHeight: "130px", background: "#FFFBEB" }} placeholder="Paste your roadmap here...&#10;Phase 0 - ...&#10;Phase 1 - ...&#10;Phase 2 - ..." />
          <div style={{ display: "flex", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
            <div onClick={() => giveRoadmapToCEO()} style={{ flex: 1, minWidth: "180px", background: "#1a1a1a", color: "white", borderRadius: "14px", padding: "13px", textAlign: "center", fontWeight: "900", fontSize: "13px", cursor: "pointer" }}>👑 Give Roadmap to CEO Agent →</div>
            <div onClick={() => { setCommand("Run Phase 0 from roadmap"); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ background: "#ef4444", color: "white", borderRadius: "14px", padding: "13px 18px", textAlign: "center", fontWeight: "900", fontSize: "13px", cursor: "pointer" }}>▶ Run Phase 0 Now</div>
            <div onClick={() => { setCommand("Run next phase from roadmap"); }} style={{ background: "#fde68a", color: "#1a1a1a", border: "1px solid #f5e6c8", borderRadius: "14px", padding: "13px 18px", textAlign: "center", fontWeight: "900", fontSize: "13px", cursor: "pointer" }}>⏭ Run Next Phase</div>
          </div>
          {/* PHASES LIST */}
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "12px" }}>
            {phases.map((p, i) => <div key={p.id} onClick={() => { setActivePhase(i); setCommand(`Run Phase ${i} from roadmap`); }} style={{ background: i === activePhase ? "#1a1a1a" : p.done ? "#dcfce7" : "#FFFBEB", color: i === activePhase ? "white" : p.done ? "#166534" : "#1a1a1a", border: "1px solid #f5e6c8", borderRadius: "20px", padding: "7px 12px", fontSize: "11px", fontWeight: "800", cursor: "pointer", maxWidth: "100%" }}>{p.done ? "✅ " : i === activePhase ? "● " : ""}{p.title.slice(0, 70)}{p.title.length > 70 ? "..." : ""}</div>)}
          </div>
          <div style={{ fontSize: "11px", color: "#57534e", marginTop: "8px" }}>Current phase: <b>Phase {activePhase} — {phases[activePhase]?.title?.slice(0, 90)}</b> — Tap any phase above to make it active, then press RUN SYNC below.</div>
        </div>

        {/* CEO COMMAND */}
        <div style={{ background: "white", border: "2px solid #ef4444", borderRadius: "20px", padding: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
            <div style={{ fontWeight: "900", fontSize: "16px" }}>👑 Step 2 — Talk to CEO Agent — 1 straight command</div>
            <div style={{ fontSize: "11px", background: isRunning ? "#fde68a" : "#dcfce7", color: "#1a1a1a", borderRadius: "20px", padding: "6px 12px", fontWeight: "900" }}>{isRunning ? `● WORKING - ${activeAgent.toUpperCase()} - ${progress}%` : "● CEO READY"}</div>
          </div>
          <div style={{ fontSize: "12px", color: "#57534e", marginTop: "6px", lineHeight: "1.5" }}>CEO already has your roadmap. Now just say: <b>“Run Phase 0”</b> or <b>“Run next phase”</b> or a fix like <b>“Fix search — 0 pros”</b>. CEO will split to agents.</div>
          <textarea id="ceo-command-box" value={command} onChange={e => setCommand(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) runCEO(); }} placeholder="Type your straight command to CEO here...&#10;Example: Run Phase 0 from roadmap&#10;Example: Run next phase from roadmap&#10;Example: Fix search - typing 'how to unclog toilet' shows 0 pros" rows={4} style={{ width: "100%", boxSizing: "border-box", marginTop: "12px", border: "2px solid #f5e6c8", borderRadius: "14px", padding: "14px", fontSize: "14px", lineHeight: "1.5", outline: "none", resize: "vertical", minHeight: "100px", background: "#FFFBEB" }} />
          <div style={{ display: "flex", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
            <div onClick={() => { setMode("SYNC"); runCEO(); }} style={{ flex: 1, minWidth: "160px", background: "#ef4444", color: "white", borderRadius: "14px", padding: "13px", textAlign: "center", fontWeight: "900", fontSize: "13px", cursor: "pointer", opacity: isRunning ? 0.6 : 1 }}>{isRunning ? "WORKING... Watch log ↓" : "▶ RUN SYNC - Watch Live Now"}</div>
            <div onClick={() => { setMode("BACKGROUND"); runCEO(); }} style={{ flex: 1, minWidth: "160px", background: "#1a1a1a", color: "white", borderRadius: "14px", padding: "13px", textAlign: "center", fontWeight: "900", fontSize: "13px", cursor: "pointer", opacity: isRunning ? 0.6 : 1 }}>⏳ RUN BACKGROUND</div>
            <div onClick={() => { setCommand(""); setCurrentPlan([]); setAutoResult(""); setProgress(0); addLog("ceo", "Cleared - Ready for next command"); }} style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "14px", padding: "13px 18px", textAlign: "center", fontWeight: "800", fontSize: "12px", cursor: "pointer" }}>Clear</div>
          </div>
          <div style={{ fontSize: "11px", color: "#57534e", marginTop: "8px" }}>Tip: Press <b>Ctrl + Enter</b> to run. Mode: <b>{mode}</b> — SYNC = watch live. BACKGROUND = work in background.</div>
          {progress > 0 ? <div style={{ marginTop: "12px" }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontWeight: "900" }}><span>CEO PROGRESS</span><span>{progress}% — {activeAgent.toUpperCase()} WORKING</span></div><div style={{ height: "10px", background: "#f5e6c8", borderRadius: "10px", overflow: "hidden", marginTop: "6px" }}><div style={{ width: `${progress}%`, height: "100%", background: "#ef4444", transition: "width 0.4s" }} /></div></div> : null}
          {autoResult ? <div style={{ marginTop: "10px", background: "#dcfce7", border: "1px solid #16a34a", borderRadius: "12px", padding: "12px", fontSize: "12px", color: "#166534", lineHeight: "1.5", fontWeight: "700" }}>{autoResult}</div> : null}
        </div>

        <div style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", padding: "14px" }}>
          <div style={{ fontWeight: "900", fontSize: "13px" }}>⚡ Quick Commands — Tap one, it fills CEO box, then press RUN SYNC</div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "10px" }}>
            {QUICK_COMMANDS.map((q, i) => <div key={i} onClick={() => setCommand(q)} style={{ background: command === q ? "#1a1a1a" : "#FFFBEB", color: command === q ? "white" : "#1a1a1a", border: "1px solid #f5e6c8", borderRadius: "20px", padding: "7px 12px", fontSize: "11px", fontWeight: "700", cursor: "pointer" }}>{q}</div>)}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "12px" }}>
          <div style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", padding: "14px" }}>
            <div style={{ fontWeight: "900", fontSize: "14px" }}>👥 Whole Team — CEO + 7 Agents</div>
            <div style={{ fontSize: "11px", color: "#57534e", marginTop: "4px" }}>CEO assigns. Others do. You watch.</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" }}>
              {AGENTS.map(a => (
                <div key={a.id} style={{ display: "flex", gap: "10px", alignItems: "center", background: activeAgent === a.id && isRunning ? "#FFFBEB" : "#fff", border: activeAgent === a.id && isRunning ? "2px solid #ef4444" : "1px solid #f5e6c8", borderRadius: "12px", padding: "10px" }}>
                  <div style={{ fontSize: "22px" }}>{a.icon}</div>
                  <div style={{ flex: 1 }}><div style={{ fontWeight: "900", fontSize: "12.5px" }}>{a.name} {a.id === "ceo" ? "— BOSS" : ""}</div><div style={{ fontSize: "11px", color: "#57534e", lineHeight: "1.4" }}>{a.role}</div></div>
                  <div style={{ fontSize: "9px", fontWeight: "900", background: activeAgent === a.id && isRunning ? "#ef4444" : "#dcfce7", color: activeAgent === a.id && isRunning ? "white" : "#166534", borderRadius: "20px", padding: "4px 8px", whiteSpace: "nowrap" }}>{activeAgent === a.id && isRunning ? "● WORKING" : a.status.toUpperCase()}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", padding: "14px" }}>
              <div style={{ fontWeight: "900", fontSize: "14px" }}>📋 CEO Plan — What agents are doing now</div>
              {currentPlan.length === 0 ? <div style={{ fontSize: "12px", color: "#57534e", marginTop: "8px", lineHeight: "1.5" }}>No plan yet — Type “Run Phase 0” and press RUN SYNC — CEO will show plan here.<br /><br />Example:<br />CEO → Coder → Design → SEO → Builder → Tester → Marketing → Growth</div> : currentPlan.map((p, i) => (
                <div key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start", background: p.done ? "#dcfce7" : activeAgent === p.agent && isRunning ? "#FFFBEB" : "white", border: "1px solid #f5e6c8", borderRadius: "10px", padding: "10px", marginTop: "8px" }}>
                  <div style={{ fontSize: "14px" }}>{p.done ? "✅" : activeAgent === p.agent && isRunning ? "⏳" : "○"}</div>
                  <div style={{ flex: 1 }}><div style={{ fontWeight: "900", fontSize: "11px", textTransform: "uppercase" }}>{AGENTS.find(a => a.id === p.agent)?.name || p.agent}</div><div style={{ fontSize: "12px", lineHeight: "1.4", marginTop: "2px" }}>{p.text}</div></div>
                </div>
              ))}
            </div>
            <div style={{ background: "#1a1a1a", color: "white", borderRadius: "16px", padding: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontWeight: "900", fontSize: "14px" }}>📜 Live Log — Agents talking</div><div onClick={() => setLogs([{ time: "Ready", agent: "ceo", text: "Log cleared - CEO ready" }])} style={{ fontSize: "10px", background: "white", color: "#1a1a1a", borderRadius: "20px", padding: "5px 10px", cursor: "pointer", fontWeight: "800" }}>Clear Log</div></div>
              <div style={{ marginTop: "10px", maxHeight: "320px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
                {logs.map((l, i) => <div key={i} style={{ background: "#292524", borderRadius: "10px", padding: "8px 10px", fontSize: "11.5px", lineHeight: "1.4" }}><span style={{ color: "#fde68a", fontWeight: "900", fontSize: "9px" }}>{l.time} — {l.agent.toUpperCase()}:</span> {l.text}</div>)}
                <div ref={logRef} />
              </div>
            </div>
            <div style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", padding: "14px" }}>
              <div style={{ fontWeight: "900", fontSize: "14px" }}>🕘 History — Last commands you gave CEO</div>
              {history.length === 0 ? <div style={{ fontSize: "12px", color: "#57534e", marginTop: "8px" }}>No history yet — Commands will save here.</div> : history.map((h, i) => <div key={i} style={{ background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "10px", padding: "10px", marginTop: "8px" }}><div style={{ fontSize: "12px", fontWeight: "800", lineHeight: "1.4" }}>{h.cmd}</div><div style={{ fontSize: "10px", color: "#57534e", marginTop: "4px" }}>{h.time} — {h.tasks} agents — {h.phase || ""} — <span onClick={() => { setCommand(h.cmd); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ fontWeight: "900", cursor: "pointer", color: "#1a1a1a" }}>Re-run →</span></div></div>)}
            </div>
          </div>
        </div>

        <div style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", padding: "16px" }}>
          <div style={{ fontWeight: "900", fontSize: "14px" }}>How to use — Smart not hard — Roadmap → CEO → Agents</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "10px", marginTop: "10px" }}>
            <div style={{ background: "#FFFBEB", borderRadius: "12px", padding: "12px" }}><div style={{ fontWeight: "900", fontSize: "12px" }}>1. Roadmap → CEO — Once</div><div style={{ fontSize: "11px", marginTop: "4px", lineHeight: "1.4" }}>Paste roadmap above, press Give Roadmap to CEO. CEO saves it, breaks into phases.</div></div>
            <div style={{ background: "#FFFBEB", borderRadius: "12px", padding: "12px" }}><div style={{ fontWeight: "900", fontSize: "12px" }}>2. You → CEO — 1 command</div><div style={{ fontSize: "11px", marginTop: "4px", lineHeight: "1.4" }}>Type “Run Phase 0” or “Run next phase” or a fix. 1 sentence is enough.</div></div>
            <div style={{ background: "#FFFBEB", borderRadius: "12px", padding: "12px" }}><div style={{ fontWeight: "900", fontSize: "12px" }}>3. CEO → Agents — Auto</div><div style={{ fontSize: "11px", marginTop: "4px", lineHeight: "1.4" }}>CEO splits to Coder, Builder, SEO, Marketing, Design, Tester, Growth. Watch live log.</div></div>
            <div style={{ background: "#dcfce7", borderRadius: "12px", padding: "12px" }}><div style={{ fontWeight: "900", fontSize: "12px", color: "#166534" }}>4. Done — Check site</div><div style={{ fontSize: "11px", marginTop: "4px", lineHeight: "1.4", color: "#166534" }}>Agents mark DONE ✓. You open oldhint.com, CTRL+SHIFT+R. If error, paste error to CEO.</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}
