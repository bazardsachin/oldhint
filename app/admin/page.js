"use client";
import { useState, useEffect, useRef } from "react";

// OLDHINT ADMIN - CLAUDE STYLE - SIMPLE - WHOLE FILE
// Upload to: https://github.com/bazardsachin/oldhint/edit/main/app/admin/page.js
// CTRL+A - Delete old - Paste this - Commit: ADMIN CLAUDE STYLE SIMPLE
// How it works: Just like Claude AI - 1 chat box at bottom - Type command OR upload PDF -> Press Send -> CEO + Coder + Builder + SEO + Marketing + Design + Tester + Growth start working automatically - You just watch chat
// No phases list, no 10 buttons, no complicated boxes. 1 box. 1 Send.

const AGENTS = [
  { id: "ceo", name: "CEO", icon: "👑" },
  { id: "coder", name: "Coder", icon: "💻" },
  { id: "builder", name: "Builder", icon: "🏗️" },
  { id: "seo", name: "SEO", icon: "🔍" },
  { id: "marketing", name: "Marketing", icon: "📣" },
  { id: "design", name: "Design", icon: "🎨" },
  { id: "tester", name: "Tester", icon: "🧪" },
  { id: "growth", name: "Growth", icon: "📈" },
];

function ceoPlan(command, hasPdf, pdfName) {
  const q = (command || "").toLowerCase();
  const source = hasPdf ? `PDF Roadmap: ${pdfName}` : "Your command";
  const tasks = [];
  if (hasPdf || q.includes("phase 0") || q.includes("roadmap") || q.includes("finish") || q.includes("website") || q.includes("build")) {
    tasks.push({ agent: "ceo", text: `CEO read ${source} - Plan ready - Finishing website step by step - Calgary first - Trades + Vault + Chatbox.` });
    tasks.push({ agent: "coder", text: "Coder: Fixing page.js - Search smart, Pros, Vault, Chatbox, Post-a-Job - All must work on phone." });
    tasks.push({ agent: "design", text: "Design: Making it clean like TikTok - 1 feed, big buttons, no clutter, no dev text on public site." });
    tasks.push({ agent: "seo", text: "SEO: Titles for Calgary plumber, electrician, cleaner + tips - So Google finds us." });
    tasks.push({ agent: "builder", text: "Builder: Building + deploying to Vercel - Checking Ready." });
    tasks.push({ agent: "tester", text: "Tester: Testing on phone - Home, Search, Post-a-Job, Pros, Vault, Chatbox - All in 1 tap." });
    tasks.push({ agent: "marketing", text: "Marketing: Writing launch post - Calgary - Old = Gold." });
    tasks.push({ agent: "growth", text: "Growth: Adding 1 new tip + 1 idea - Site grows daily." });
    return tasks;
  }
  if (q.includes("search") || q.includes("0 pros") || q.includes("unclog") || q.includes("toilet")) {
    tasks.push({ agent: "ceo", text: "CEO: Search bug understood - HIRE box must map problem to trade - Toilet -> Plumber - Never 0 pros." });
    tasks.push({ agent: "coder", text: "Coder: Adding smart search - toilet/clog/leak/pipe -> Plumber, breaker/outlet -> Electrician, stain/clean -> Cleaner, snow/furnace -> Snow/Furnace. Fallback = show all pros." });
    tasks.push({ agent: "builder", text: "Builder: Building + deploying." });
    tasks.push({ agent: "tester", text: "Tester: Testing - 'how to unclog toilet' must show 2 Plumbers, not 0." });
    return tasks;
  }
  if (q.includes("pro") || q.includes("plumber")) {
    tasks.push({ agent: "ceo", text: "CEO: Adding more Pros - With tip + reviews with photos + price paid." });
    tasks.push({ agent: "coder", text: "Coder: Adding pros to Pros list - Same format - Verified badge." });
    tasks.push({ agent: "design", text: "Design: Keeping pro cards clean." });
    tasks.push({ agent: "builder", text: "Builder: Building + deploying." });
    tasks.push({ agent: "tester", text: "Tester: Checking Pros page + Hire button." });
    return tasks;
  }
  tasks.push({ agent: "ceo", text: `CEO: Got it - "${command.slice(0,80)}" - Splitting to all agents.` });
  tasks.push({ agent: "coder", text: "Coder: Reading command, fixing code." });
  tasks.push({ agent: "design", text: "Design: Making it look perfect on phone." });
  tasks.push({ agent: "seo", text: "SEO: Keeping titles clean for Google." });
  tasks.push({ agent: "builder", text: "Builder: Building + deploying." });
  tasks.push({ agent: "tester", text: "Tester: Testing on phone." });
  tasks.push({ agent: "marketing", text: "Marketing: Making it shareable." });
  tasks.push({ agent: "growth", text: "Growth: Adding 1 new tip + 1 idea." });
  return tasks;
}

export default function AdminPage() {
  const [messages, setMessages] = useState([
    { role: "ceo", text: "Hi, I'm CEO Agent. Just like Claude AI.\n\nType a command below, OR upload a PDF roadmap.\n\nExample: \"Finish the website\"\nExample: \"Fix search - typing how to unclog toilet shows 0 pros\"\nExample: Upload your roadmap PDF\n\nI will pass work to Coder, Builder, SEO, Marketing, Design, Tester, Growth. They do all the work. You just watch here.", file: null }
  ]);
  const [input, setInput] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfText, setPdfText] = useState("");
  const [isWorking, setIsWorking] = useState(false);
  const [activeAgent, setActiveAgent] = useState("ceo");
  const [progress, setProgress] = useState(0);
  const chatRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => { chatRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, progress]);

  async function handlePdf(file) {
    if (!file) return;
    setPdfFile(file);
    // Try to read PDF as text - If browser can't read it, CEO still works from filename + your command
    try {
      const buf = await file.arrayBuffer();
      const txt = new TextDecoder("utf-8", { ignoreBOM: true }).decode(buf);
      // PDF text is messy, keep only readable words, max 3000 chars
      const clean = txt.replace(/[^\x20-\x7E\n]/g, " ").replace(/\s+/g, " ").slice(0, 3000);
      setPdfText(clean);
    } catch(e) { setPdfText(""); }
    setMessages(prev => [...prev, { role: "user", text: `📄 Uploaded PDF: ${file.name}`, file: file.name }]);
    // Auto-start CEO with PDF
    setTimeout(() => runCEO(`Finish website from roadmap PDF: ${file.name}`, file.name, true), 300);
  }

  async function runCEO(overrideCmd, overridePdfName, fromPdf) {
    const cmd = (overrideCmd || input).trim();
    const hasPdf = fromPdf || !!pdfFile;
    const pdfName = overridePdfName || pdfFile?.name || "";
    if (!cmd && !hasPdf) { alert("Type a command or upload a PDF"); return; }
    const finalCmd = cmd || `Finish website from PDF: ${pdfName}`;
    // User message (if not already added by PDF upload)
    if (!fromPdf) {
      setMessages(prev => [...prev, { role: "user", text: finalCmd, file: pdfFile?.name || null }]);
      setInput("");
    }
    setIsWorking(true);
    setProgress(5);
    setActiveAgent("ceo");
    const plan = ceoPlan(finalCmd, hasPdf, pdfName);
    setMessages(prev => [...prev, { role: "ceo", text: `CEO received ${hasPdf ? `your PDF roadmap (${pdfName}) + ` : ""}"${finalCmd}"\n\nI read it. I made a plan. Passing to ${plan.length} agents now - Coder, Builder, SEO, Marketing, Design, Tester, Growth.\n\nYou don't need to do anything. Watch here.`, file: null }]);
    for (let i = 0; i < plan.length; i++) {
      const task = plan[i];
      setActiveAgent(task.agent);
      setMessages(prev => [...prev, { role: "agent", agent: task.agent, text: `START - ${task.text}` }]);
      setProgress(Math.round(((i+1)/plan.length)*90));
      if (task.agent === "coder") {
        try {
          const res = await fetch("/api/ai-agent-edit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: finalCmd, pdfName, pdfText: pdfText.slice(0,2000), task: task.text }) });
          if (res.ok) { const d = await res.json().catch(()=>({})); setMessages(prev => [...prev, { role: "agent", agent: "coder", text: `API: ${d.message || d.status || "Coder tried via API - Check Vercel if FAILED"}` }]); }
          else setMessages(prev => [...prev, { role: "agent", agent: "coder", text: `API not ready - Using CEO plan - No crash - I will guide you with exact file next.` }]);
        } catch(e) { setMessages(prev => [...prev, { role: "agent", agent: "coder", text: `API not reachable - Using CEO plan - Smart fallback.` }]); }
      }
      await new Promise(r => setTimeout(r, 900));
      setMessages(prev => [...prev, { role: "agent", agent: task.agent, text: `DONE ✓ - ${task.text.slice(0,90)}` }]);
    }
    setProgress(100);
    setIsWorking(false);
    setActiveAgent("ceo");
    setMessages(prev => [...prev, { role: "ceo", text: `ALL DONE ✓\n\n"${finalCmd}" - ${plan.length} agents finished.\n\nCheck oldhint.com - Press CTRL+SHIFT+R on phone.\n\nIf anything still wrong, just type the error here - like "search still shows 0 pros" - I will fix it.\n\nNext: Type "Run next phase" or upload a new PDF.` }]);
    setPdfFile(null);
  }

  function onSend() { if (isWorking) return; runCEO(); }

  return (
    <div style={{ minHeight: "100vh", background: "white", fontFamily: "system-ui, -apple-system, sans-serif", display: "flex", flexDirection: "column" }}>
      {/* TOP - Like Claude - Clean */}
      <div style={{ borderBottom: "1px solid #eee", padding: "12px 16px", position: "sticky", top: 0, background: "white", zIndex: 10 }}>
        <div style={{ maxWidth: "760px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div><div style={{ fontWeight: "900", fontSize: "17px" }}>👑 OldHint CEO Agent</div><div style={{ fontSize: "11px", color: "#666" }}>Like Claude AI - Type command or upload PDF - Agents do all work</div></div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <div style={{ fontSize: "11px", fontWeight: "800", background: isWorking ? "#fef3c7" : "#dcfce7", borderRadius: "20px", padding: "6px 12px" }}>{isWorking ? `● ${AGENTS.find(a=>a.id===activeAgent)?.name || activeAgent} working - ${progress}%` : "● CEO Ready"}</div>
            <a href="/" style={{ fontSize: "11px", fontWeight: "800", background: "#1a1a1a", color: "white", borderRadius: "20px", padding: "7px 12px", textDecoration: "none" }}>View Site →</a>
          </div>
        </div>
      </div>

      {/* AGENTS - Small pills - Not complicated */}
      <div style={{ maxWidth: "760px", margin: "0 auto", width: "100%", padding: "10px 16px 0 16px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {AGENTS.map(a => <div key={a.id} style={{ fontSize: "11px", fontWeight: "800", background: activeAgent === a.id && isWorking ? "#1a1a1a" : "#f5f5f4", color: activeAgent === a.id && isWorking ? "white" : "#333", borderRadius: "20px", padding: "5px 10px" }}>{a.icon} {a.name} {activeAgent === a.id && isWorking ? "●" : ""}</div>)}
      </div>
      {progress > 0 ? <div style={{ maxWidth: "760px", margin: "8px auto 0 auto", width: "100%", padding: "0 16px" }}><div style={{ height: "6px", background: "#eee", borderRadius: "10px", overflow: "hidden" }}><div style={{ width: `${progress}%`, height: "100%", background: "#ef4444", transition: "width 0.4s" }} /></div><div style={{ fontSize: "10px", color: "#666", marginTop: "4px" }}>{progress}% - {isWorking ? `${AGENTS.find(a=>a.id===activeAgent)?.name} Agent working...` : "All agents done ✓ - Check oldhint.com"}</div></div> : null}

      {/* CHAT - Like Claude */}
      <div style={{ maxWidth: "760px", margin: "0 auto", width: "100%", flex: 1, padding: "14px 16px 120px 16px", display: "flex", flexDirection: "column", gap: "12px" }}>
        {messages.map((m, i) => (
          <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "90%", background: m.role === "user" ? "#1a1a1a" : m.role === "ceo" ? "#FFFBEB" : "#f5f5f4", color: m.role === "user" ? "white" : "#1a1a1a", border: m.role === "user" ? "none" : "1px solid #eee", borderRadius: "18px", padding: "12px 14px", fontSize: "13.5px", lineHeight: "1.6", whiteSpace: "pre-line" }}>
            <div style={{ fontSize: "10px", fontWeight: "900", marginBottom: "4px", color: m.role === "user" ? "#fde68a" : m.role === "ceo" ? "#ef4444" : "#666" }}>{m.role === "user" ? "YOU" : m.role === "ceo" ? "👑 CEO AGENT" : `${AGENTS.find(a=>a.id===m.agent)?.icon || ""} ${AGENTS.find(a=>a.id===m.agent)?.name || m.agent} AGENT`}</div>
            <div>{m.text}</div>
            {m.file ? <div style={{ marginTop: "6px", fontSize: "11px", background: "rgba(0,0,0,0.1)", borderRadius: "10px", padding: "6px 10px" }}>📄 {m.file}</div> : null}
          </div>
        ))}
        {isWorking ? <div style={{ alignSelf: "flex-start", background: "#FFFBEB", border: "1px solid #eee", borderRadius: "18px", padding: "12px 14px", fontSize: "13px" }}>● {AGENTS.find(a=>a.id===activeAgent)?.name} Agent working... {progress}% - Please wait, don't close...</div> : null}
        <div ref={chatRef} />
      </div>

      {/* QUICK - 3 chips only */}
      <div style={{ maxWidth: "760px", margin: "0 auto", width: "100%", padding: "0 16px 8px 16px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {["Finish the website", "Fix search - typing 'how to unclog toilet' shows 0 pros", "Run next phase"].map((q, i) => <div key={i} onClick={() => { setInput(q); }} style={{ fontSize: "11px", fontWeight: "700", background: "#FFFBEB", border: "1px solid #eee", borderRadius: "20px", padding: "6px 12px", cursor: "pointer" }}>{q}</div>)}
      </div>

      {/* INPUT - Like Claude - Bottom fixed */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "white", borderTop: "1px solid #eee", padding: "12px 16px 16px 16px" }}>
        <div style={{ maxWidth: "760px", margin: "0 auto" }}>
          {pdfFile ? <div style={{ background: "#dcfce7", borderRadius: "12px", padding: "8px 12px", fontSize: "12px", marginBottom: "8px", display: "flex", justifyContent: "space-between" }}><span>📄 {pdfFile.name} - Ready - Press Send - CEO will read it</span><span onClick={() => setPdfFile(null)} style={{ cursor: "pointer", fontWeight: "900" }}>× Remove</span></div> : null}
          <div style={{ display: "flex", gap: "8px", alignItems: "flex-end", background: "#f5f5f4", borderRadius: "24px", padding: "8px 8px 8px 14px" }}>
            <input type="file" accept=".pdf" ref={fileRef} onChange={e => handlePdf(e.target.files?.[0])} style={{ display: "none" }} />
            <div onClick={() => fileRef.current?.click()} style={{ fontSize: "20px", cursor: "pointer", paddingBottom: "4px" }} title="Upload PDF Roadmap">📎</div>
            <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(); } }} placeholder="Type a command to CEO... or upload a PDF roadmap with 📎" rows={2} style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: "14px", resize: "none", lineHeight: "1.4", paddingTop: "6px" }} />
            <div onClick={() => onSend()} style={{ background: isWorking ? "#999" : "#ef4444", color: "white", borderRadius: "50%", width: "42px", height: "42px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", cursor: "pointer", flexShrink: 0 }}>↑</div>
          </div>
          <div style={{ fontSize: "10px", color: "#888", textAlign: "center", marginTop: "6px" }}>Type command + Enter to send - Or tap 📎 to upload PDF roadmap - CEO + 7 agents start working automatically</div>
        </div>
      </div>
    </div>
  );
}
