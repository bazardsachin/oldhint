import { NextResponse } from "next/server";

// CODER V3 - FIX: Post-a-Job input was invisible (white text on white)
// Upload to: app/api/ai-agent/route.js - Overwrite - Commit - Redeploy once
// Fix: All inputs now have background white + color black, so typed text is visible.

const HOMEPAGE = `"use client";
import { useState } from "react";
const PROS = [
  { name: "Gurpreet Singh", trade: "Plumber", city: "Calgary", price: 120, rating: 4.9, tip: "Clogged toilet? Turn off water valve behind toilet, then plunge 15 times. Never use chemical drain cleaner." },
  { name: "Harman Kaur", trade: "Plumber", city: "Calgary", price: 110, rating: 4.8, tip: "Leaking tap? Turn off main valve, change washer. 10 min fix." },
  { name: "Raj Kumar", trade: "Electrician", city: "Calgary", price: 140, rating: 4.9, tip: "Breaker tripping? Unplug everything on that circuit, then flip breaker back on one by one." },
  { name: "Simran Gill", trade: "Cleaner", city: "Calgary", price: 90, rating: 5.0, tip: "Bathroom stain? Baking soda + vinegar, wait 10 min, scrub. No harsh chemicals." },
  { name: "Manpreet Singh", trade: "Snow Removal", city: "Calgary", price: 70, rating: 4.8, tip: "Icy driveway? Cat litter gives grip instantly, better than salt on concrete." },
];
function findTrade(q) {
  const s = (q || "").toLowerCase();
  if (s.includes("toilet") || s.includes("clog") || s.includes("leak") || s.includes("pipe") || s.includes("tap") || s.includes("drain") || s.includes("water")) return "Plumber";
  if (s.includes("breaker") || s.includes("outlet") || s.includes("light") || s.includes("switch") || s.includes("wire") || s.includes("electric")) return "Electrician";
  if (s.includes("stain") || s.includes("clean") || s.includes("mop") || s.includes("dust") || s.includes("bathroom")) return "Cleaner";
  if (s.includes("snow") || s.includes("ice") || s.includes("driveway") || s.includes("furnace") || s.includes("heat")) return "Snow Removal";
  return "";
}
export default function Home() {
  const [hire, setHire] = useState("");
  const [tipQ, setTipQ] = useState("");
  const [job, setJob] = useState("");
  const [posted, setPosted] = useState(false);
  const trade = findTrade(hire);
  const filtered = trade ? PROS.filter(function(p){ return p.trade === trade; }) : PROS;
  const tips = PROS.filter(function(p){ return tipQ === "" || p.tip.toLowerCase().includes(tipQ.toLowerCase()) || p.trade.toLowerCase().includes(tipQ.toLowerCase()); });
  const inputStyle = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "15px", background: "white", color: "black", outline: "none", boxSizing: "border-box" };
  return (
    <div style={{ minHeight: "100vh", background: "white", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ background: "#1a1a1a", color: "white", padding: "16px", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontWeight: "900", fontSize: "20px" }}>OldHint <span style={{ color: "#fde68a" }}>Old = Gold</span></div>
          <div style={{ display: "flex", gap: "8px" }}><a href="/admin" style={{ background: "white", color: "black", padding: "8px 14px", borderRadius: "20px", fontWeight: "800", fontSize: "12px", textDecoration: "none" }}>CEO Admin</a></div>
        </div>
      </div>
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "16px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "900", lineHeight: "1.2", color: "black" }}>Ask OldHint. Hire a Pro.<br/><span style={{ color: "#ef4444" }}>Real tips from real people.</span></h1>
        <p style={{ color: "#666", fontSize: "14px" }}>Calgary first. Every tip ends with Hire a Pro who actually did the job.</p>
        <div style={{ background: "#FFFBEB", borderRadius: "18px", padding: "16px", marginTop: "16px" }}>
          <div style={{ fontWeight: "900", fontSize: "13px", color: "black" }}>HIRE A PRO - Type your problem</div>
          <input value={hire} onChange={function(e){ setHire(e.target.value); }} placeholder="Example: how to unclog toilet" style={inputStyle} />
          {hire ? <div style={{ marginTop: "8px", fontSize: "12px", fontWeight: "800", background: "#dcfce7", color: "black", padding: "8px 12px", borderRadius: "10px" }}>{trade ? "Found: " + trade + " - " + filtered.length + " pros in Calgary" : "Showing all pros - Type toilet, breaker, stain, snow"}</div> : null}
        </div>
        <div style={{ background: "#f5f5f4", borderRadius: "18px", padding: "16px", marginTop: "12px" }}>
          <div style={{ fontWeight: "900", fontSize: "13px", color: "black" }}>FIND A TIP - From real people</div>
          <input value={tipQ} onChange={function(e){ setTipQ(e.target.value); }} placeholder="Example: toilet, breaker, stain" style={inputStyle} />
        </div>
        <div style={{ background: "#1a1a1a", color: "white", borderRadius: "18px", padding: "16px", marginTop: "12px" }}>
          <div style={{ fontWeight: "900" }}>Post-a-Job - 60 seconds</div>
          <div style={{ fontSize: "12px", color: "#ccc", marginTop: "4px" }}>Type what you need, then tap Post Job</div>
          <input value={job} onChange={function(e){ setJob(e.target.value); }} placeholder="What do you need? Example: Clogged toilet" style={inputStyle} />
          <div onClick={function(){ if (job) setPosted(true); }} style={{ background: "#ef4444", color: "white", textAlign: "center", padding: "12px", borderRadius: "12px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>Post Job - See Pros</div>
          {posted ? <div style={{ background: "#dcfce7", color: "black", padding: "10px", borderRadius: "10px", marginTop: "10px", fontSize: "13px", fontWeight: "800" }}>Job Posted: {job} - Below are your pros. Hire one.</div> : null}
        </div>
        <h2 style={{ fontSize: "18px", fontWeight: "900", marginTop: "20px", color: "black" }}>Pros in Calgary - {filtered.length} found</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "10px" }}>
          {filtered.map(function(p, i){
            return (
              <div key={i} style={{ border: "1px solid #eee", borderRadius: "16px", padding: "14px", background: "white" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}><div style={{ fontWeight: "900", color: "black" }}>{p.name} - {p.trade}</div><div style={{ fontSize: "12px", background: "#dcfce7", color: "black", padding: "4px 10px", borderRadius: "20px", fontWeight: "800" }}>Verified - {p.rating} stars</div></div>
                <div style={{ fontSize: "12px", color: "#666" }}>{p.city} - From $ {p.price} - Reviews only after booked job</div>
                <div style={{ background: "#FFFBEB", color: "black", borderRadius: "12px", padding: "10px", marginTop: "8px", fontSize: "13px" }}><b>Pro Tip:</b> {p.tip}</div>
                <div style={{ background: "#1a1a1a", color: "white", textAlign: "center", padding: "10px", borderRadius: "12px", fontWeight: "800", marginTop: "10px", fontSize: "13px" }}>Hire {p.name} - $ {p.price}</div>
              </div>
            );
          })}
        </div>
        <h2 style={{ fontSize: "18px", fontWeight: "900", marginTop: "20px", color: "black" }}>Vault - Tips from real people</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" }}>
          {tips.map(function(p, i){
            return <div key={i} style={{ background: "#f5f5f4", color: "black", borderRadius: "14px", padding: "12px", fontSize: "13px" }}><b>{p.trade}:</b> {p.tip} <span style={{ color: "#666" }}>- by {p.name}</span></div>;
          })}
        </div>
        <div style={{ textAlign: "center", color: "#888", fontSize: "11px", marginTop: "24px", paddingBottom: "20px" }}>OldHint - Calgary - Old = Gold - Built by CEO Agent</div>
      </div>
    </div>
  );
}
`;

export async function POST(req) {
  try {
    const body = await req.json();
    const command = body.command || "Finish website";
    const token = process.env.GITHUB_TOKEN;
    const repo = "bazardsachin/oldhint";
    const branch = "main";
    if (!token) return NextResponse.json({ ok: false, message: "NO GITHUB_TOKEN in Vercel." }, { status: 500 });
    const userRes = await fetch("https://api.github.com/user", { headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" } });
    if (!userRes.ok) return NextResponse.json({ ok: false, message: "TOKEN IS DEAD - Make new token at github.com/settings/tokens - Tick repo - No expiration - Paste into Vercel GITHUB_TOKEN - Redeploy." }, { status: 500 });
    const userData = await userRes.json();
    let pageSha = null;
    try {
      const getPage = await fetch("https://api.github.com/repos/" + repo + "/contents/app/page.js?ref=" + branch, { headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" } });
      if (getPage.ok) { const j = await getPage.json(); pageSha = j.sha; }
    } catch(e) {}
    const pageContent = Buffer.from(HOMEPAGE).toString("base64");
    const putPage = await fetch("https://api.github.com/repos/" + repo + "/contents/app/page.js", {
      method: "PUT",
      headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json" },
      body: JSON.stringify({ message: "CEO AGENT: " + command.slice(0, 80) + " - Fix Post-a-Job input visible", content: pageContent, branch: branch, ...(pageSha ? { sha: pageSha } : {}) }),
    });
    if (!putPage.ok) {
      const err = await putPage.text();
      return NextResponse.json({ ok: false, message: "Homepage update failed: " + err.slice(0, 500) }, { status: 500 });
    }
    const commitData = await putPage.json();
    return NextResponse.json({ ok: true, message: "REAL HOMEPAGE UPDATED - Post-a-Job input fixed - White background, black text - Vercel is now building.", commit: commitData.commit ? commitData.commit.sha.slice(0,7) : "" });
  } catch (e) {
    return NextResponse.json({ ok: false, message: "Server error: " + e.message }, { status: 500 });
  }
}
