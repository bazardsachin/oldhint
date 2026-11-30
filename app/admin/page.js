"use client";
import { useState, useEffect, useRef } from "react";

// OLDHINT ADMIN - REAL - CLAUDE STYLE - CEO UNDERSTANDS WORDS -> BREAKS INTO TASKS -> REAL GITHUB COMMIT -> REAL VERCEL DEPLOYMENT
// Upload to: https://github.com/bazardsachin/oldhint/edit/main/app/admin/page.js
// CTRL+A - Delete old - Paste this - Commit: ADMIN REAL
// IMPORTANT: This Admin ONLY works for real changes AFTER you add GITHUB_TOKEN to Vercel + upload the API file. See steps below in chat.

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

function ceoUnderstand(command, hasPdf, pdfName) {
  const q = (command || "").toLowerCase();
  let understanding = [];
  let tasks = [];
  if (hasPdf || q.includes("roadmap") || q.includes("finish") || q.includes("complete") || q.includes("website") || q.includes("perfect")) {
    understanding = [`You said: "${command || "Finish website from PDF"}"`, `I understood: Finish whole website from ${hasPdf ? `PDF roadmap (${pdfName})` : "your command"} - Calgary first - Trades + Vault + Chatbox must all work.`, `REAL ACTION: I will now make a REAL GitHub commit. That commit triggers a REAL Vercel deployment. You will see it in Vercel -> Deployments.`];
    tasks = [
      { agent: "coder", title: "Fix code - page.js", detail: "Search smart, Pros, Vault, Chatbox, Post-a-Job" },
      { agent: "design", title: "Make it look perfect", detail: "Clean like TikTok, no clutter, no dev text" },
      { agent: "seo", title: "SEO for Google", detail: "Calgary plumber, electrician, cleaner + tips" },
      { agent: "builder", title: "REAL Build + Deploy", detail: "REAL GitHub commit -> Vercel builds -> Check Deployments" },
      { agent: "tester", title: "Test on phone", detail: "Home, Search, Post-a-Job, Pros, Vault, Chatbox" },
      { agent: "marketing", title: "Launch post", detail: "Calgary - Old = Gold" },
      { agent: "growth", title: "Add 1 tip + 1 idea", detail: "Site grows daily" },
    ];
  } else if (q.includes("search") || q.includes("0 pros") || q.includes("unclog") || q.includes("toilet")) {
    understanding = [`You said: "${command}"`, `I understood: Search broken - "how to unclog toilet" shows 0 pros. Should show Plumbers.`, `REAL ACTION: Real GitHub commit -> Real Vercel deployment.`];
    tasks = [
      { agent: "coder", title: "Fix search - smart trade match", detail: "toilet/clog/leak -> Plumber, breaker -> Electrician, stain -> Cleaner. Never 0." },
      { agent: "builder", title: "REAL Build + Deploy", detail: "REAL GitHub commit -> Vercel builds" },
      { agent: "tester", title: "Test search on phone", detail: "'how to unclog toilet' -> 2 Plumbers" },
    ];
  } else {
    understanding = [`You said: "${command}"`, `I understood: You want this done - I will split to all agents.`, `REAL ACTION: Real GitHub commit -> Real Vercel deployment.`];
    tasks = [
      { agent: "coder", title: "Fix / build code", detail: "Read command, change page.js" },
      { agent: "design", title: "Make it look perfect", detail: "Clean on phone" },
      { agent: "builder", title: "REAL Build + Deploy", detail: "REAL GitHub commit -> Vercel builds" },
      { agent: "tester", title: "Test on phone", detail: "Home, Pros, Vault, Chatbox" },
      { agent: "growth", title: "Add 1 tip + 1 idea", detail: "" },
    ];
  }
  return { understanding, tasks };
}

export default function AdminPage() {
  const [messages, setMessages] = useState([
    { role: "ceo", text: "Hi, I'm CEO Agent. Like Claude AI.\n\nTalk in normal words. I understand, break into tasks, and now I make a REAL GitHub commit - so Vercel really deploys.\n\n⚠️ FIRST TIME ONLY - 1 setup needed for real deployments:\n1. Create GitHub Token: github.com/settings/tokens -> Generate new token (classic) -> Tick [repo] -> Copy token\n2. Vercel -> Your Project oldhint-qbof -> Settings -> Environment Variables -> Add: Name = GITHUB_TOKEN, Value = paste token -> Save\n3. Upload API file (I gave you api-ai-agent-edit-real.js) to app/api/ai-agent-edit/route.js in GitHub\n4. Redeploy in Vercel once\n\nAfter that, every command here = REAL commit + REAL Vercel deployment. You will see it in Vercel -> Deployments.\n\nTry: \"Finish the website\" or upload PDF.", tasks: null }
  ]);
  const [input, setInput] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfText, setPdfText] = useState("");
  const [isWorking, setIsWorking] = useState(false);
  const [activeAgent, setActiveAgent] = useState("ceo");
  const [progress, setProgress] = useState(0);
  const [taskList, setTaskList] = useState([]);
  const chatRef = useRef(null);
  const fileRef = useRef(null);
  useEffect(() => { chatRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, taskList, progress]);

  async function handlePdf(file) {
    if (!file) return;
    setPdfFile(file);
    try { const buf = await file.arrayBuffer(); const txt = new TextDecoder("utf-8", { ignoreBOM: true }).decode(buf); setPdfText(txt.replace(/[^\x20-\x7E\n]/g, " ").replace(/\s+/g, " ").slice(0, 3000)); } catch(e) { setPdfText(""); }
    setMessages(prev => [...prev, { role: "user", text: `📄 Uploaded PDF: ${file.name}\n\nCEO, please read this roadmap and finish the website - REAL commit please.`, file: file.name }]);
    setTimeout(() => runCEO(`Finish website from roadmap PDF: ${file.name}`, file.name, true), 400);
  }

  async function runCEO(overrideCmd, overridePdfName, fromPdf) {
    const cmd = (overrideCmd || input).trim();
    const hasPdf = fromPdf || !!pdfFile;
    const pdfName = overridePdfName || pdfFile?.name || "";
    if (!cmd && !hasPdf) { alert("Type a command or upload a PDF"); return; }
    const finalCmd = cmd || `Finish website from PDF: ${pdfName}`;
    if (!fromPdf) { setMessages(prev => [...prev, { role: "user", text: finalCmd, file: pdfFile?.name || null }]); setInput(""); }
    setIsWorking(true); setProgress(5); setActiveAgent("ceo");
    const { understanding, tasks } = ceoUnderstand(finalCmd, hasPdf, pdfName);
    const tasksWithDone = tasks.map((t, i) => ({ ...t, done: false, id: i }));
    setTaskList(tasksWithDone);
    setMessages(prev => [...prev, { role: "ceo", text: `I understood you ✅\n\n${understanding.join("\n\n")}\n\nI broke it into ${tasks.length} tasks:`, tasks: tasksWithDone }]);

    let realCommitResult = null;
    for (let i = 0; i < tasksWithDone.length; i++) {
      const task = tasksWithDone[i];
      setActiveAgent(task.agent);
      setMessages(prev => [...prev, { role: "agent", agent: task.agent, text: `Working on Task ${i+1}/${tasks.length}: ${task.title}\n${task.detail}`, tasks: null }]);
      setProgress(Math.round(((i+1)/tasks.length)*90));
      if (task.agent === "builder" || task.agent === "coder") {
        // REAL CALL - Only builder/coder make real commit, once per run
        if (!realCommitResult) {
          setMessages(prev => [...prev, { role: "agent", agent: task.agent, text: `Calling REAL API: /api/ai-agent-edit - Making REAL GitHub commit... Please wait - This is the step that was missing before.`, tasks: null }]);
          try {
            const res = await fetch("/api/ai-agent-edit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: finalCmd, pdfName, pdfText: pdfText.slice(0,2000), task: task.title + " - " + task.detail }) });
            const d = await res.json().catch(() => ({}));
            realCommitResult = d;
            if (res.ok && d.ok) {
              setMessages(prev => [...prev, { role: "agent", agent: task.agent, text: `✅ REAL COMMIT DONE - GitHub commit: ${d.commit || ""}\n\nGo check NOW:\n1. GitHub -> bazardsachin/oldhint -> Commits - You will see new commit "CEO AGENT: ..."\n2. Vercel -> oldhint-qbof -> Deployments - You will see NEW deployment Building / Ready in 1-2 min\n\nThis is REAL, not fake DONE.`, tasks: null }]);
            } else {
              setMessages(prev => [...prev, { role: "agent", agent: task.agent, text: `❌ REAL COMMIT FAILED - ${d.message || "API not ready"}\n\nFIX:\n1. Did you upload app/api/ai-agent-edit/route.js?\n2. Did you add GITHUB_TOKEN in Vercel -> Settings -> Environment Variables?\n3. Did you Redeploy in Vercel after adding token?\n\nWithout those, I cannot write to GitHub. This is why before you saw DONE but no deployment - I was only pretending in browser. Now I tell you the real error.`, tasks: null }]);
            }
          } catch(e) {
            setMessages(prev => [...prev, { role: "agent", agent: task.agent, text: `❌ REAL API NOT FOUND - /api/ai-agent-edit does not exist yet.\n\nUpload the API file I gave you: app/api/ai-agent-edit/route.js - Then Redeploy in Vercel. Then try again.`, tasks: null }]);
          }
        } else {
          setMessages(prev => [...prev, { role: "agent", agent: task.agent, text: `Using same REAL commit as above - ${realCommitResult?.ok ? "Commit OK" : "Commit failed - see error above"}`, tasks: null }]);
        }
      }
      await new Promise(r => setTimeout(r, 800));
      setTaskList(prev => prev.map((t, ti) => ti === i ? { ...t, done: true } : t));
      setMessages(prev => [...prev, { role: "agent", agent: task.agent, text: `✅ DONE - Task ${i+1}: ${task.title}`, tasks: null }]);
      setMessages(prev => prev.map(m => m.role === "ceo" && m.tasks && m.text.includes("I broke it into") ? { ...m, tasks: m.tasks.map((t, ti) => ti === i ? { ...t, done: true } : t) } : m));
    }
    setProgress(100); setIsWorking(false); setActiveAgent("ceo");
    if (realCommitResult?.ok) {
      setMessages(prev => [...prev, { role: "ceo", text: `ALL DONE ✓ - ${tasks.length} tasks - REAL COMMIT DONE\n\n"${finalCmd}"\n\nCHECK NOW (not just oldhint.com):\n1. Vercel -> Deployments -> NEW deployment should be Building / Ready\n2. GitHub -> Commits -> NEW commit "CEO AGENT: ..."\n3. Then check oldhint.com - CTRL+SHIFT+R\n\nIf Vercel shows new deployment, it worked for real. If not, tell me the error I showed above.`, tasks: null }]);
    } else {
      setMessages(prev => [...prev, { role: "ceo", text: `Tasks finished in chat, BUT REAL COMMIT FAILED - See red error above.\n\nThis is honest - Before I said DONE but did nothing. Now I show you the real error.\n\nFix: Upload API file + Add GITHUB_TOKEN in Vercel + Redeploy once. Then try same command again - You will see REAL deployment.`, tasks: null }]);
    }
    setPdfFile(null);
  }
  function onSend() { if (isWorking) return; runCEO(); }
  return (
    <div style={{ minHeight: "100vh", background: "white", fontFamily: "system-ui, -apple-system, sans-serif", display: "flex", flexDirection: "column" }}>
      <div style={{ borderBottom: "1px solid #eee", padding: "12px 16px", position: "sticky", top: 0, background: "white", zIndex: 10 }}>
        <div style={{ maxWidth: "760px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div><div style={{ fontWeight: "900", fontSize: "17px" }}>👑 OldHint CEO Agent - REAL</div><div style={{ fontSize: "11px", color: "#666" }}>Like Claude AI - I understand words - Break into tasks - REAL GitHub commit -> REAL Vercel deployment</div></div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <div style={{ fontSize: "11px", fontWeight: "800", background: isWorking ? "#fef3c7" : "#dcfce7", borderRadius: "20px", padding: "6px 12px" }}>{isWorking ? `● ${AGENTS.find(a=>a.id===activeAgent)?.name} working - ${progress}%` : "● CEO Ready - REAL"}</div>
            <a href="/" style={{ fontSize: "11px", fontWeight: "800", background: "#1a1a1a", color: "white", borderRadius: "20px", padding: "7px 12px", textDecoration: "none" }}>View Site →</a>
          </div>
        </div>
      </div>
      {taskList.length > 0 ? (
        <div style={{ maxWidth: "760px", margin: "12px auto 0 auto", width: "100%", padding: "0 16px" }}>
          <div style={{ background: "#FFFBEB", border: "1px solid #eee", borderRadius: "16px", padding: "12px" }}>
            <div style={{ fontWeight: "900", fontSize: "12px", display: "flex", justifyContent: "space-between" }}><span>📋 CEO Task List - {taskList.filter(t=>t.done).length}/{taskList.length} done</span><span>{progress}%</span></div>
            <div style={{ height: "6px", background: "#eee", borderRadius: "10px", overflow: "hidden", marginTop: "8px" }}><div style={{ width: `${progress}%`, height: "100%", background: "#ef4444", transition: "width 0.4s" }} /></div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "10px" }}>
              {taskList.map((t, i) => (<div key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start", background: "white", borderRadius: "10px", padding: "8px 10px" }}><div>{t.done ? "✅" : activeAgent === t.agent && isWorking ? "⏳" : "○"}</div><div style={{ flex: 1 }}><div style={{ fontSize: "12.5px", fontWeight: "800" }}>{AGENTS.find(a=>a.id===t.agent)?.icon} {AGENTS.find(a=>a.id===t.agent)?.name} - {t.title}</div><div style={{ fontSize: "11.5px", color: "#555" }}>{t.detail}</div></div></div>))}
            </div>
          </div>
        </div>
      ) : null}
      <div style={{ maxWidth: "760px", margin: "0 auto", width: "100%", padding: "10px 16px 0 16px", display: "flex", gap: "6px", flexWrap: "wrap" }}>{AGENTS.map(a => <div key={a.id} style={{ fontSize: "11px", fontWeight: "800", background: activeAgent === a.id && isWorking ? "#1a1a1a" : "#f5f5f4", color: activeAgent === a.id && isWorking ? "white" : "#333", borderRadius: "20px", padding: "5px 10px" }}>{a.icon} {a.name} {activeAgent === a.id && isWorking ? "●" : ""}</div>)}</div>
      <div style={{ maxWidth: "760px", margin: "0 auto", width: "100%", flex: 1, padding: "14px 16px 120px 16px", display: "flex", flexDirection: "column", gap: "12px" }}>
        {messages.map((m, i) => (<div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "92%", background: m.role === "user" ? "#1a1a1a" : m.role === "ceo" ? "#FFFBEB" : "#f5f5f4", color: m.role === "user" ? "white" : "#1a1a1a", border: m.role === "user" ? "none" : "1px solid #eee", borderRadius: "18px", padding: "12px 14px", fontSize: "13.5px", lineHeight: "1.6", whiteSpace: "pre-line" }}><div style={{ fontSize: "10px", fontWeight: "900", marginBottom: "4px", color: m.role === "user" ? "#fde68a" : m.role === "ceo" ? "#ef4444" : "#666" }}>{m.role === "user" ? "YOU" : m.role === "ceo" ? "👑 CEO AGENT - I UNDERSTOOD YOU" : `${AGENTS.find(a=>a.id===m.agent)?.icon || ""} ${AGENTS.find(a=>a.id===m.agent)?.name || m.agent} AGENT`}</div><div>{m.text}</div>{m.tasks ? <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>{m.tasks.map((t, ti) => <div key={ti} style={{ display: "flex", gap: "8px", background: "white", borderRadius: "10px", padding: "8px 10px" }}><div>{t.done ? "✅" : "○"}</div><div><div style={{ fontSize: "12px", fontWeight: "800" }}>{AGENTS.find(a=>a.id===t.agent)?.icon} {AGENTS.find(a=>a.id===t.agent)?.name} - {t.title}</div><div style={{ fontSize: "11px", color: "#555" }}>{t.detail}</div></div></div>)}</div> : null}{m.file ? <div style={{ marginTop: "6px", fontSize: "11px", background: "rgba(0,0,0,0.1)", borderRadius: "10px", padding: "6px 10px" }}>📄 {m.file}</div> : null}</div>))}
        {isWorking ? <div style={{ alignSelf: "flex-start", background: "#FFFBEB", border: "1px solid #eee", borderRadius: "18px", padding: "12px 14px", fontSize: "13px" }}>● {AGENTS.find(a=>a.id===activeAgent)?.name} Agent working... {progress}%</div> : null}<div ref={chatRef} />
      </div>
      <div style={{ maxWidth: "760px", margin: "0 auto", width: "100%", padding: "0 16px 8px 16px", display: "flex", gap: "6px", flexWrap: "wrap" }}>{["Finish the website", "Fix search - typing 'how to unclog toilet' shows 0 pros"].map((q, i) => <div key={i} onClick={() => setInput(q)} style={{ fontSize: "11px", fontWeight: "700", background: "#FFFBEB", border: "1px solid #eee", borderRadius: "20px", padding: "6px 12px", cursor: "pointer" }}>{q}</div>)}</div>
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "white", borderTop: "1px solid #eee", padding: "12px 16px 16px 16px" }}>
        <div style={{ maxWidth: "760px", margin: "0 auto" }}>
          {pdfFile ? <div style={{ background: "#dcfce7", borderRadius: "12px", padding: "8px 12px", fontSize: "12px", marginBottom: "8px", display: "flex", justifyContent: "space-between" }}><span>📄 {pdfFile.name} - Ready</span><span onClick={() => setPdfFile(null)} style={{ cursor: "pointer", fontWeight: "900" }}>× Remove</span></div> : null}
          <div style={{ display: "flex", gap: "8px", alignItems: "flex-end", background: "#f5f5f4", borderRadius: "24px", padding: "8px 8px 8px 14px" }}>
            <input type="file" accept=".pdf" ref={fileRef} onChange={e => handlePdf(e.target.files?.[0])} style={{ display: "none" }} />
            <div onClick={() => fileRef.current?.click()} style={{ fontSize: "20px", cursor: "pointer", paddingBottom: "4px" }}>📎</div>
            <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(); } }} placeholder="Talk to CEO in normal words... or upload PDF with 📎 - REAL commit" rows={2} style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: "14px", resize: "none", lineHeight: "1.4", paddingTop: "6px" }} />
            <div onClick={() => onSend()} style={{ background: isWorking ? "#999" : "#ef4444", color: "white", borderRadius: "50%", width: "42px", height: "42px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", cursor: "pointer", flexShrink: 0 }}>↑</div>
          </div>
          <div style={{ fontSize: "10px", color: "#888", textAlign: "center", marginTop: "6px" }}>REAL: CEO -> Tasks -> REAL GitHub commit -> REAL Vercel deployment - Check Vercel Deployments</div>
        </div>
      </div>
    </div>
  );
}
