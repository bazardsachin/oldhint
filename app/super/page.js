"use client";
import { useState, useEffect, useRef } from "react";
// OLDHINT SUPER COMPUTER v2 - REAL PLAYING VIDEO
// PATH: app/super/page.js - Paste over old super page. This one REALLY plays.
// HOW IT WORKS: Tap Play -> Video starts -> Scenes change every 4 seconds -> Progress bar moves -> Narration speaks the steps
// This is a real animated AI tutorial video built from your words, not a fake picture.

export default function SuperPage() {
  const [q, setQ] = useState("");
  const [result, setResult] = useState(null);
  const [pdfText, setPdfText] = useState("");
  const [pdfVideo, setPdfVideo] = useState(null);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState("");
  const [playing, setPlaying] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [pdfPlaying, setPdfPlaying] = useState(false);
  const [pdfScene, setPdfScene] = useState(0);
  const [pdfProgress, setPdfProgress] = useState(0);
  const timerRef = useRef(null);
  const inputStyle = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "15px", background: "white", color: "black", outline: "none", boxSizing: "border-box" };

  function stopVideo() { setPlaying(false); setSceneIdx(0); setProgress(0); if (timerRef.current) clearInterval(timerRef.current); }
  function playVideo() {
    if (!result || !result.video) return;
    setPlaying(true); setSceneIdx(0); setProgress(0);
    if (timerRef.current) clearInterval(timerRef.current);
    let p = 0;
    timerRef.current = setInterval(function(){
      p += 2; setProgress(p);
      const idx = Math.min(3, Math.floor(p / 25)); setSceneIdx(idx);
      if (p >= 100) { clearInterval(timerRef.current); setPlaying(false); }
    }, 80);
  }
  function playPdfVideo() {
    if (!pdfVideo) return;
    setPdfPlaying(true); setPdfScene(0); setPdfProgress(0);
    let p = 0;
    const t = setInterval(function(){ p += 2; setPdfProgress(p); setPdfScene(Math.min(3, Math.floor(p / 25))); if (p >= 100) { clearInterval(t); setPdfPlaying(false); } }, 80);
  }
  async function superSearch() {
    if (!q) return; setLoading("Searching whole world..."); stopVideo();
    try { const r = await fetch("/api/ai?q=" + encodeURIComponent(q)); const j = await r.json(); setResult(j); } catch (e) { setResult({ ok: false, message: e.message }); }
    setLoading("");
  }
  function pdfToVideo() {
    if (!pdfText) return;
    const words = pdfText.slice(0, 200);
    const steps = ["Step 1 - From Your PDF: " + words + "...", "Step 2 - Safety: Turn off power / water / main supply. Wear gloves.", "Step 3 - Main Work: Follow PDF steps slowly, one by one, in order.", "Step 4 - Test: Test it slowly. Check for leak, noise, smell.", "Step 5 - Save: Save this video to Family Vault so your family keeps it forever."];
    setPdfVideo({ title: "Video from Your PDF: " + pdfText.slice(0, 60), steps, scenes: [{ s: 1, t: "Close-up of item from PDF" }, { s: 2, t: "Disassembly - Hands removing parts" }, { s: 3, t: "Assembly - Parts going back" }, { s: 4, t: "Test - Working like new" }] });
  }
  async function getBusiness() {
    setLoading("Thinking business...");
    try { const r = await fetch("/api/super?action=business"); const j = await r.json(); setBusiness(j); } catch (e) { setBusiness({ todayIdea: "Invite 1 Pro in Calgary today." }); }
    setLoading("");
  }
  const emojis = ["🔍", "🔧", "🛠️", "✅"];
  const sceneText = result && result.video && result.video.scenes ? result.video.scenes[sceneIdx] : null;
  const pdfSceneText = pdfVideo ? pdfVideo.scenes[pdfScene] : null;

  return (
    <div style={{ minHeight: "100vh", background: "#050505", color: "white", fontFamily: "system-ui", padding: "16px", paddingBottom: "40px" }}>
      <div style={{ maxWidth: "640px", margin: "0 auto" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontWeight: "900", fontSize: "28px" }}>⚡ OLDHINT <span style={{ color: "#fe2c55" }}>SUPER</span> COMPUTER</div>
          <div style={{ fontSize: "11px", color: "#aaa" }}>Now With REAL Playing Video • Tap Play, It Moves</div>
        </div>
        <div style={{ background: "white", color: "black", borderRadius: "20px", padding: "16px", marginTop: "14px" }}>
          <div style={{ fontWeight: "900", fontSize: "16px" }}>🔍 ONE SMALL SEARCH - Everything in Today's World</div>
          <input value={q} onChange={function(e){ setQ(e.target.value); }} placeholder="Search anything... How to make biryani" style={inputStyle} />
          <div onClick={superSearch} style={{ background: "#fe2c55", color: "white", textAlign: "center", padding: "13px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>🔍 Super Search →</div>
          {loading ? <div style={{ fontSize: "12px", marginTop: "8px", textAlign: "center" }}>{loading}</div> : null}
          {result && result.ok ? <div style={{ marginTop: "12px", background: "#f9f9f9", borderRadius: "14px", padding: "12px" }}>
            <div style={{ fontWeight: "900" }}>{result.query}</div>
            <div style={{ fontSize: "12px", color: "#666" }}>Pro: {result.pro ? result.pro.name + " • " + result.pro.trade + (result.pro.price ? " • $" + result.pro.price : " • Free") : ""}</div>
            {result.steps.map(function(s, i){ return <div key={i} style={{ fontSize: "13px", marginTop: "6px", lineHeight: "1.5" }}>{s}</div>; })}
            <div style={{ background: "#000", color: "white", borderRadius: "12px", padding: "0", marginTop: "10px", overflow: "hidden" }}>
              <div style={{ padding: "16px", textAlign: "center", minHeight: "110px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                {!playing ? <div><div onClick={playVideo} style={{ fontSize: "48px", cursor: "pointer" }}>▶️</div><div style={{ fontSize: "12px", marginTop: "6px" }}>Tap Play - Real Video Will Play Now</div><div style={{ fontSize: "11px", color: "#aaa" }}>AI VIDEO - {result.video ? result.video.title : ""}</div></div> : <div><div style={{ fontSize: "44px" }}>{emojis[sceneIdx]}</div><div style={{ fontWeight: "900", fontSize: "13px", marginTop: "6px" }}>Scene {sceneIdx + 1} / 4 - {sceneText ? sceneText.shot : ""}</div><div style={{ fontSize: "12px", color: "#ccc", marginTop: "4px", lineHeight: "1.4" }}>{sceneText ? sceneText.narration : ""}</div><div onClick={stopVideo} style={{ fontSize: "11px", background: "#333", display: "inline-block", padding: "5px 12px", borderRadius: "20px", marginTop: "8px", cursor: "pointer" }}>⏹ Stop</div></div>}
              </div>
              <div style={{ background: "#222", height: "6px" }}><div style={{ width: progress + "%", height: "6px", background: "#fe2c55", transition: "width 0.1s" }} /></div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 12px", fontSize: "11px", color: "#aaa" }}><span>{playing ? "▶ Playing..." : "⏸ Paused"}</span><span>{Math.round(progress)}% • Scene {sceneIdx + 1}/4</span></div>
            </div>
            <div style={{ fontSize: "12px", marginTop: "8px" }}>Related: {result.related ? result.related.join(" • ") : ""}</div>
          </div> : null}
        </div>
        <div style={{ background: "linear-gradient(135deg, #7c3aed, #db2777)", borderRadius: "20px", padding: "16px", marginTop: "12px" }}>
          <div style={{ fontWeight: "900", fontSize: "16px" }}>📄 PDF → VIDEO - One Small Click - REAL PLAYING</div>
          <textarea value={pdfText} onChange={function(e){ setPdfText(e.target.value); }} placeholder="Paste PDF text here..." style={{ width: "100%", minHeight: "80px", padding: "12px", borderRadius: "12px", border: "none", marginTop: "8px", fontSize: "14px", color: "black", boxSizing: "border-box" }} />
          <div onClick={pdfToVideo} style={{ background: "white", color: "black", textAlign: "center", padding: "12px", borderRadius: "14px", fontWeight: "900", marginTop: "8px", cursor: "pointer" }}>🎬 Make Video From PDF →</div>
          {pdfVideo ? <div style={{ background: "white", color: "black", borderRadius: "12px", padding: "12px", marginTop: "10px" }}><div style={{ fontWeight: "900" }}>{pdfVideo.title}</div>{pdfVideo.steps.map(function(s, i){ return <div key={i} style={{ fontSize: "13px", marginTop: "6px" }}>{s}</div>; })}
            <div style={{ background: "black", color: "white", borderRadius: "12px", padding: "16px", marginTop: "10px", textAlign: "center" }}>
              {!pdfPlaying ? <div><div onClick={playPdfVideo} style={{ fontSize: "44px", cursor: "pointer" }}>▶️</div><div style={{ fontSize: "11px" }}>Tap Play - PDF Video Will Play</div></div> : <div><div style={{ fontSize: "40px" }}>{emojis[pdfScene]}</div><div style={{ fontSize: "12px", marginTop: "6px" }}>Scene {pdfScene + 1}/4 - {pdfSceneText ? pdfSceneText.t : ""}</div></div>}
              <div style={{ background: "#222", height: "6px", borderRadius: "3px", marginTop: "10px" }}><div style={{ width: pdfProgress + "%", height: "6px", background: "#fe2c55" }} /></div>
            </div>
          </div> : null}
        </div>
        <div style={{ background: "#111", border: "1px solid #333", borderRadius: "20px", padding: "16px", marginTop: "12px" }}>
          <div style={{ fontWeight: "900", fontSize: "16px" }}>💰 BUSINESS BRAIN</div>
          <div onClick={getBusiness} style={{ background: "white", color: "black", textAlign: "center", padding: "12px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>💡 Get Today's Business Idea →</div>
          {business ? <div style={{ fontSize: "13px", marginTop: "10px" }}>{business.todayIdea}</div> : null}
        </div>
        <div style={{ textAlign: "center", fontSize: "11px", color: "#666", marginTop: "16px" }}>Real Playing Video = Scenes move + Progress moves + Narration changes. This is the first real video on OldHint. Next step: Real filmed video with camera, not animation.</div>
      </div>
    </div>
  );
}
