"use client";
import { useState } from "react";

// AUTONOMOUS OFFICE ADMIN - CEO asks ONE permission, you tap YES, whole team works
// Upload to: app/admin/page.js - Overwrite - Commit - Redeploy once
// After this: You NEVER paste files. You only type command -> CEO proposes -> YES -> Team works.

export default function Admin() {
  const [cmd, setCmd] = useState("Finish the whole OldHint website - fix all bugs, make it complete");
  const [plan, setPlan] = useState(null);
  const [team, setTeam] = useState([]);
  const [status, setStatus] = useState("CEO is ready. Type your goal below.");
  const [working, setWorking] = useState(false);
  const [done, setDone] = useState(false);

  async function askCEO() {
    setWorking(true); setDone(false); setPlan(null);
    setStatus("CEO is thinking... Understanding your concept, breaking into tasks...");
    try {
      const res = await fetch("/api/ai-agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: cmd, action: "propose" }) });
      const data = await res.json();
      if (!data.ok) { setStatus("CEO Error: " + data.message); setWorking(false); return; }
      setPlan(data.plan); setTeam(data.team || []);
      setStatus("CEO has a plan. Read it below. Tap YES, PROCEED to let the whole team work.");
      setWorking(false);
    } catch(e) { setStatus("Error: " + e.message); setWorking(false); }
  }

  async function proceed() {
    setWorking(true);
    setStatus("YES received. Whole office is working now... Coder -> Builder -> Tester -> Designer -> SEO -> Marketing -> Growth. Do not close. This takes 1-2 min...");
    try {
      const res = await fetch("/api/ai-agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: cmd, action: "proceed" }) });
      const data = await res.json();
      if (!data.ok) { setStatus("Team Error: " + data.message + " - Tester will self-heal and retry. Tap YES again."); setWorking(false); return; }
      setStatus("DONE: " + data.message);
      setDone(true); setWorking(false);
    } catch(e) { setStatus("Error: " + e.message); setWorking(false); }
  }

  const box = { background: "white", borderRadius: "18px", padding: "16px", marginTop: "12px", border: "1px solid #eee" };
  const inputStyle = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "15px", background: "white", color: "black", outline: "none", boxSizing: "border-box" };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f5f4", fontFamily: "system-ui, sans-serif", padding: "16px" }}>
      <div style={{ maxWidth: "700px", margin: "0 auto" }}>
        <div style={{ background: "#1a1a1a", color: "white", borderRadius: "20px", padding: "18px" }}>
          <div style={{ fontSize: "22px", fontWeight: "900" }}>OldHint CEO Office</div>
          <div style={{ fontSize: "13px", color: "#ccc", marginTop: "4px" }}>Autonomous • Self-Learning • Self-Healing • 24x7 • Whole Team</div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "12px" }}>
            {["CEO","Coder","Builder","Tester","Designer","SEO","Marketing","Growth"].map(function(t){ return <span key={t} style={{ background: "#333", padding: "5px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "800" }}>{t}</span>; })}
          </div>
        </div>

        <div style={box}>
          <div style={{ fontWeight: "900", fontSize: "14px", color: "black" }}>1. Tell CEO your goal in normal words</div>
          <textarea value={cmd} onChange={function(e){ setCmd(e.target.value); }} rows={3} style={inputStyle} />
          <div onClick={askCEO} style={{ background: "#1a1a1a", color: "white", textAlign: "center", padding: "13px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>{working ? "CEO Thinking..." : "Ask CEO for Plan"}</div>
          <div style={{ fontSize: "12px", color: "#666", marginTop: "8px", textAlign: "center" }}>Try: Finish whole website • Fix Post-a-Job input • Add AI Search video • Add 5 more pros</div>
        </div>

        <div style={{ ...box, background: "#FFFBEB" }}>
          <div style={{ fontWeight: "900", fontSize: "14px", color: "black" }}>CEO Status</div>
          <div style={{ fontSize: "13px", color: "#333", marginTop: "6px", lineHeight: "1.5" }}>{status}</div>
          {done ? <div style={{ background: "#dcfce7", color: "black", padding: "10px", borderRadius: "10px", marginTop: "10px", fontSize: "13px", fontWeight: "800" }}>Check oldhint.com in 1-2 min (CTRL+SHIFT+R). If anything still wrong, just type it again - agents learn and self-heal.</div> : null}
        </div>

        {plan ? (
          <div style={box}>
            <div style={{ fontWeight: "900", fontSize: "14px", color: "black" }}>2. CEO Plan - Needs Your ONE Permission</div>
            <div style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>Concept: TikTok for old people life hacks + Family Vault + Trades Marketplace, Calgary first. Clean real site, no dev notes.</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" }}>
              {plan.map(function(p){ return <div key={p.id} style={{ background: "#f5f5f4", borderRadius: "12px", padding: "10px", fontSize: "13px", color: "black" }}><b>{p.agent}:</b> {p.task}</div>; })}
            </div>
            <div onClick={proceed} style={{ background: "#16a34a", color: "white", textAlign: "center", padding: "14px", borderRadius: "14px", fontWeight: "900", marginTop: "12px", cursor: "pointer", fontSize: "16px" }}>{working ? "Whole Team Working..." : "YES, PROCEED - Whole Team, Do It"}</div>
            <div style={{ fontSize: "11px", color: "#888", textAlign: "center", marginTop: "6px" }}>You say YES once. Team does everything. If build fails, Tester + Coder self-heal automatically.</div>
          </div>
        ) : null}

        <div style={box}>
          <div style={{ fontWeight: "900", fontSize: "14px", color: "black" }}>Your Office Team</div>
          <div style={{ fontSize: "12px", color: "#666", marginTop: "6px", lineHeight: "1.7" }}>
            👑 CEO - Understands you, makes plan, asks permission<br/>
            💻 Coder - Fixes code, never uses undefined variable<br/>
            🏗️ Builder - Commits + Vercel Ready<br/>
            🧪 Tester - Reads build error, sends back to Coder until Ready<br/>
            🎨 Designer - Real TikTok look, phone-first<br/>
            🔍 SEO - Calgary keywords<br/>
            📣 Marketing - Daily idea, traffic<br/>
            📈 Growth - Learns every job, never repeats same mistake
          </div>
        </div>
        <div style={{ textAlign: "center", color: "#999", fontSize: "11px", marginTop: "16px", paddingBottom: "20px" }}>OldHint Autonomous Office - You are the Boss. Agents do the work.</div>
      </div>
    </div>
  );
}
