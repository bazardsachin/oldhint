"use client";
import { useState, useEffect } from "react";
export default function AgentPage() {
  const [data, setData] = useState(null);
  const [words, setWords] = useState("How to rebuild SBC 350 engine");
  const [video, setVideo] = useState(null);
  async function wakeAgent() {
    setData({ loading: true });
    try { const r = await fetch("/api/agent"); const j = await r.json(); setData(j); } catch (e) { setData({ ok: false, message: e.message }); }
  }
  async function makeVideo() {
    setVideo({ loading: true });
    try { const r = await fetch("/api/agent/video", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ words }) }); const j = await r.json(); setVideo(j); } catch (e) { setVideo({ ok: false, message: e.message }); }
  }
  useEffect(function(){ wakeAgent(); }, []);
  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "white", fontFamily: "system-ui", padding: "16px" }}>
      <div style={{ maxWidth: "620px", margin: "0 auto" }}>
        <div style={{ fontWeight: "900", fontSize: "24px" }}>🧠 OldHint Living Agent</div>
        <div style={{ fontSize: "12px", color: "#aaa" }}>Lives behind oldhint.com • Learns from its own experiences • Decides on its own for routine work</div>
        <div style={{ background: "#1a1a1a", borderRadius: "20px", padding: "16px", marginTop: "14px", border: "1px solid #333" }}>
          <div style={{ fontWeight: "900" }}>Self-Awareness Score: {data && data.awareness !== undefined ? data.awareness + " / 100" : "Loading..."}</div>
          <div style={{ fontSize: "12px", color: "#aaa", marginTop: "4px" }}>Score = How many experiences it remembers + How few times it repeats same mistake. Grows every day it works.</div>
          <div style={{ background: "#222", height: "10px", borderRadius: "10px", marginTop: "8px", overflow: "hidden" }}><div style={{ width: (data && data.awareness ? data.awareness : 0) + "%", height: "10px", background: "#fe2c55" }} /></div>
          <div style={{ fontSize: "12px", marginTop: "10px" }}>Experiences: {data && data.experiencesCount !== undefined ? data.experiencesCount : "-"} • Last Action: {data && data.actionTaken ? data.actionTaken : "-"}</div>
          <div style={{ fontSize: "12px", marginTop: "4px", color: "#ccc" }}>{data && data.lesson ? data.lesson : ""}</div>
          <div onClick={wakeAgent} style={{ background: "#fe2c55", textAlign: "center", padding: "12px", borderRadius: "14px", fontWeight: "900", marginTop: "12px", cursor: "pointer" }}>Wake Agent - Let It Decide →</div>
        </div>
        <div style={{ background: "white", color: "black", borderRadius: "20px", padding: "16px", marginTop: "12px" }}>
          <div style={{ fontWeight: "900" }}>🎬 Real Words → AI Video</div>
          <div style={{ fontSize: "12px", color: "#666" }}>Type in real words. Agent makes video script + steps. No need to learn commands.</div>
          <input value={words} onChange={function(e){ setWords(e.target.value); }} placeholder="How to rebuild SBC 350 engine" style={{ width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "15px", background: "white", color: "black", boxSizing: "border-box" }} />
          <div onClick={makeVideo} style={{ background: "black", color: "white", textAlign: "center", padding: "12px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>Make AI Video Script →</div>
          {video && video.ok ? <div style={{ marginTop: "12px" }}><div style={{ fontWeight: "900" }}>{video.title}</div>{video.steps.map(function(s, i){ return <div key={i} style={{ fontSize: "13px", marginTop: "6px" }}>{s}</div>; })}<div style={{ fontSize: "12px", marginTop: "10px", background: "#f5f5f5", padding: "10px", borderRadius: "10px" }}>Scenes: {video.scenes.map(function(s){ return s.scene + ". " + s.shot; }).join(" | ")}</div></div> : null}
        </div>
        <div style={{ fontSize: "11px", color: "#666", textAlign: "center", marginTop: "16px" }}>This agent is a learning machine, not a human. It remembers, decides, learns. It does not feel. It gets smarter at OldHint every day.</div>
      </div>
    </div>
  );
}
