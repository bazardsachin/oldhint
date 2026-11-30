"use client";
import { useState } from "react";

// IDEA READER ADMIN - Agents read your COMPLETE IDEA like a human
// Upload to: app/admin/page.js - Overwrite - Commit - Redeploy once
// How to use: Paste your FULL idea in the big box -> Tap SAVE IDEA -> Agents read it -> Tap ASK CEO -> Tap YES

const DEFAULT_IDEA = `OldHint - Complete Idea:

OldHint is TikTok for old people life hacks.
Real old people / families post life hacks from years of skills - building/restoring a car, grandma making pickles, clogged toilet, biryani, SBC 350 engine rebuild, restore 1968 Charger Dodge.
Every TikTok option + creative ideas.

People can:
1. Make an account - Viewer, Old Person, Pro
2. Post a Tip / Video - Title + steps, goes live
3. Post a Job - 60 seconds, phone optional
4. Hire a Pro - Calgary first, Verified, reviews only after booked job with job photos + price paid
5. Save to Family Vault - Save tips for kids, forever
6. Search with AI - Ask anything, get exact step-by-step + big AI tutorial video on-site of engine/item itself assembling/disassembling, NOT YouTube, NOT small answer

Design: Premium TikTok style, black + red, phone-first, clean real website, no dev notes, no agent text visible to customers.
Goal: Make me successful. Agents must be autonomous, self-learning, self-healing, test and correct any mistake by themselves, work 24x7 like a whole office team.
Agents ask ONE permission, I say YES, they do the work.`;

export default function Admin() {
  const [idea, setIdea] = useState(DEFAULT_IDEA);
  const [cmd, setCmd] = useState("Build the complete OldHint startup from my IDEA above - all features working");
  const [plan, setPlan] = useState(null);
  const [status, setStatus] = useState("Paste your complete idea above. Agents will read ALL of it like a human.");
  const [working, setWorking] = useState(false);
  const [savedIdea, setSavedIdea] = useState("");
  const [done, setDone] = useState(false);

  async function saveIdea() {
    setWorking(true); setStatus("Saving your complete idea... Agents are reading it...");
    try {
      const res = await fetch("/api/ai-agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "save_idea", idea }) });
      const data = await res.json();
      if (!data.ok) { setStatus("Save failed: " + data.message); setWorking(false); return; }
      setSavedIdea(idea);
      setStatus("✅ IDEA SAVED + READ by Agents. CEO understood: " + (data.understood || "OldHint full concept") + " - Now tap ASK CEO below.");
      setWorking(false);
    } catch(e) { setStatus("Error: " + e.message); setWorking(false); }
  }

  async function askCEO() {
    setWorking(true); setDone(false); setPlan(null);
    setStatus("CEO is reading your COMPLETE IDEA again... Breaking it into tasks for the whole team...");
    try {
      const res = await fetch("/api/ai-agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: cmd, idea, action: "propose" }) });
      const data = await res.json();
      if (!data.ok) { setStatus("CEO Error: " + data.message); setWorking(false); return; }
      setPlan(data.plan);
      setStatus("CEO READ your idea. Plan below. Tap YES, PROCEED and whole team builds it.");
      setWorking(false);
    } catch(e) { setStatus("Error: " + e.message); setWorking(false); }
  }

  async function proceed() {
    setWorking(true);
    setStatus("YES received. Whole office working from your IDEA... Coder -> Tester -> Builder -> Designer -> SEO -> Marketing -> Growth. Self-test + self-heal. Do not close...");
    try {
      const res = await fetch("/api/ai-agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: cmd, idea, action: "proceed" }) });
      const data = await res.json();
      if (!data.ok) { setStatus("Team Error: " + data.message + " - Tester will self-heal. Tap YES again."); setWorking(false); return; }
      setStatus("DONE: " + data.message);
      setDone(true); setWorking(false);
    } catch(e) { setStatus("Error: " + e.message); setWorking(false); }
  }

  const inputStyle = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "14px", background: "white", color: "black", outline: "none", boxSizing: "border-box" };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f5f4", fontFamily: "system-ui, sans-serif", padding: "16px" }}>
      <div style={{ maxWidth: "720px", margin: "0 auto" }}>
        <div style={{ background: "#1a1a1a", color: "white", borderRadius: "20px", padding: "18px" }}>
          <div style={{ fontSize: "22px", fontWeight: "900" }}>OldHint CEO Office - IDEA READER</div>
          <div style={{ fontSize: "13px", color: "#ccc", marginTop: "4px" }}>Agents read your COMPLETE IDEA like a human • Remember it • Build from it • Self-Learn + Self-Heal</div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "12px" }}>
            {["CEO","Coder","Builder","Tester","Designer","SEO","Marketing","Growth"].map(function(t){ return <span key={t} style={{ background: "#333", padding: "5px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "800" }}>{t}</span>; })}
          </div>
        </div>

        <div style={{ background: "white", borderRadius: "18px", padding: "16px", marginTop: "12px", border: "1px solid #eee" }}>
          <div style={{ fontWeight: "900", fontSize: "14px", color: "black" }}>1. YOUR COMPLETE IDEA - Paste / Edit your full plan here</div>
          <div style={{ fontSize: "12px", color: "#666" }}>Agents read ALL of this, not just one line. Edit it anytime, tap SAVE IDEA, agents re-read it.</div>
          <textarea value={idea} onChange={function(e){ setIdea(e.target.value); }} rows={14} style={{ ...inputStyle, lineHeight: "1.6" }} />
          <div onClick={saveIdea} style={{ background: "#1a1a1a", color: "white", textAlign: "center", padding: "13px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>{working ? "Saving + Reading..." : "💾 SAVE IDEA - Let Agents Read It"}</div>
          {savedIdea ? <div style={{ fontSize: "12px", color: "#16a34a", fontWeight: "800", marginTop: "8px" }}>✅ Idea saved. Agents remember this idea for all future work.</div> : null}
        </div>

        <div style={{ background: "white", borderRadius: "18px", padding: "16px", marginTop: "12px", border: "1px solid #eee" }}>
          <div style={{ fontWeight: "900", fontSize: "14px", color: "black" }}>2. What should team do from this IDEA now?</div>
          <textarea value={cmd} onChange={function(e){ setCmd(e.target.value); }} rows={2} style={inputStyle} />
          <div onClick={askCEO} style={{ background: "#1a1a1a", color: "white", textAlign: "center", padding: "13px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>{working ? "CEO Reading Idea..." : "Ask CEO for Plan from My IDEA"}</div>
        </div>

        <div style={{ background: "#FFFBEB", borderRadius: "18px", padding: "16px", marginTop: "12px" }}>
          <div style={{ fontWeight: "900", fontSize: "14px", color: "black" }}>CEO Status</div>
          <div style={{ fontSize: "13px", color: "#333", marginTop: "6px", lineHeight: "1.5" }}>{status}</div>
          {done ? <div style={{ background: "#dcfce7", color: "black", padding: "10px", borderRadius: "10px", marginTop: "10px", fontSize: "13px", fontWeight: "800" }}>Check oldhint.com in 1-2 min (CTRL+SHIFT+R). Agents learned from your IDEA. If anything wrong, just type it - agents self-heal.</div> : null}
        </div>

        {plan ? (
          <div style={{ background: "white", borderRadius: "18px", padding: "16px", marginTop: "12px", border: "1px solid #eee" }}>
            <div style={{ fontWeight: "900", fontSize: "14px", color: "black" }}>3. CEO Plan from YOUR IDEA - Needs Your ONE Permission</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" }}>
              {plan.map(function(p){ return <div key={p.id} style={{ background: "#f5f5f4", borderRadius: "12px", padding: "10px", fontSize: "13px", color: "black" }}><b>{p.agent}:</b> {p.task}</div>; })}
            </div>
            <div onClick={proceed} style={{ background: "#16a34a", color: "white", textAlign: "center", padding: "14px", borderRadius: "14px", fontWeight: "900", marginTop: "12px", cursor: "pointer", fontSize: "16px" }}>{working ? "Whole Team Working from Your IDEA..." : "YES, PROCEED - Whole Team, Do It"}</div>
            <div style={{ fontSize: "11px", color: "#888", textAlign: "center", marginTop: "6px" }}>You say YES once. Team does everything. Tester self-tests, Coder self-heals until Ready.</div>
          </div>
        ) : null}

        <div style={{ background: "white", borderRadius: "18px", padding: "16px", marginTop: "12px", border: "1px solid #eee" }}>
          <div style={{ fontWeight: "900", fontSize: "14px", color: "black" }}>How Your Office Works</div>
          <div style={{ fontSize: "12px", color: "#666", marginTop: "6px", lineHeight: "1.7" }}>
            👑 CEO - Reads your COMPLETE IDEA, remembers it, makes plan<br/>
            💻 Coder - Builds from IDEA, never undefined variable<br/>
            🧪 Tester - Self-tests before commit, self-heals after build error<br/>
            🏗️ Builder - Real GitHub commit + Vercel Ready<br/>
            🎨 Designer - Premium TikTok, not cheap<br/>
            📈 Growth - Learns every job, saves lesson, never repeats mistake<br/>
            <b>You are the Boss. You paste IDEA once. You say YES once. Team does the rest.</b>
          </div>
        </div>
      </div>
    </div>
  );
}
