"use client";
import { useState, useRef } from "react";
// OLDHINT SUPER v4 - PROPER VIDEO GENERATOR FROM SEARCH
// PATH: app/super/page.js - Paste over v3
// HOW IT WORKS: Type search -> Tap Generate Proper Video -> It DRAWS a real video on canvas (scenes, title, steps, progress) -> Records it to a REAL video file (webm) -> Plays it in <video> player -> You can download it.
// This is real video generation in browser. No fake picture. The video file is created from YOUR search words.

export default function SuperPage() {
  const [q, setQ] = useState("How to make biryani");
  const [result, setResult] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pdfText, setPdfText] = useState("");
  const [pdfVideoUrl, setPdfVideoUrl] = useState("");
  const canvasRef = useRef(null);
  const inputStyle = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "15px", background: "white", color: "black", outline: "none", boxSizing: "border-box" };

  async function superSearch() {
    if (!q) return;
    try { const r = await fetch("/api/ai?q=" + encodeURIComponent(q)); const j = await r.json(); setResult(j); setVideoUrl(""); } catch (e) { setResult({ ok: false, message: e.message }); }
  }

  async function generateProperVideo(title, steps, setUrl) {
    setGenerating(true); setProgress(0);
    const canvas = document.createElement("canvas");
    canvas.width = 640; canvas.height = 360;
    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const chunks = [];
    recorder.ondataavailable = function(e){ if (e.data.size > 0) chunks.push(e.data); };
    recorder.onstop = function(){
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      setUrl(url); setGenerating(false); setProgress(100);
    };
    recorder.start();
    const scenes = [
      { bg: "#111", emoji: "🎬", head: title, sub: "OldHint AI Tutorial • OLD = GOLD" },
      { bg: "#fe2c55", emoji: "🛡️", head: "Step 1 + 2", sub: steps[0] + " " + steps[1] },
      { bg: "#0ea5e9", emoji: "🔧", head: "Step 3 - Main Work", sub: steps[2] },
      { bg: "#16a34a", emoji: "✅", head: "Step 4 + 5 - Test + Save", sub: steps[3] + " " + steps[4] },
    ];
    let frame = 0;
    const totalFrames = 240; // 8 seconds at 30fps
    const interval = setInterval(function(){
      frame++;
      const sceneIdx = Math.min(3, Math.floor(frame / 60));
      const s = scenes[sceneIdx];
      ctx.fillStyle = s.bg; ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = "white"; ctx.textAlign = "center";
      ctx.font = "bold 56px system-ui"; ctx.fillText(s.emoji, 320, 110);
      ctx.font = "bold 26px system-ui";
      const headLines = wrapText(ctx, s.head, 560);
      headLines.forEach(function(line, i){ ctx.fillText(line, 320, 160 + i * 32); });
      ctx.font = "16px system-ui";
      const subLines = wrapText(ctx, s.sub, 560);
      subLines.slice(0, 4).forEach(function(line, i){ ctx.fillText(line, 320, 220 + i * 22); });
      ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(40, 330, 560, 8);
      ctx.fillStyle = "#fff"; ctx.fillRect(40, 330, 560 * (frame / totalFrames), 8);
      ctx.font = "12px system-ui"; ctx.fillText("OLDHINT • Scene " + (sceneIdx + 1) + "/4 • " + Math.round(frame / totalFrames * 100) + "%", 320, 355);
      setProgress(Math.round(frame / totalFrames * 100));
      if (frame >= totalFrames) { clearInterval(interval); recorder.stop(); }
    }, 33);
    function wrapText(c, text, maxWidth) {
      const words = text.split(" "); const lines = []; let line = "";
      words.forEach(function(w){ const test = line + w + " "; if (c.measureText(test).width > maxWidth && line) { lines.push(line.trim()); line = w + " "; } else line = test; });
      if (line) lines.push(line.trim());
      return lines;
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#050505", color: "white", fontFamily: "system-ui", padding: "16px", paddingBottom: "40px" }}>
      <canvas ref={canvasRef} style={{ display: "none" }} />
      <div style={{ maxWidth: "640px", margin: "0 auto" }}>
        <div style={{ textAlign: "center" }}><div style={{ fontWeight: "900", fontSize: "26px" }}>⚡ OLDHINT <span style={{ color: "#fe2c55" }}>SUPER</span> • PROPER VIDEO</div><div style={{ fontSize: "11px", color: "#aaa" }}>Type search → Generate → Real video file is created → Plays in player</div></div>
        <div style={{ background: "white", color: "black", borderRadius: "20px", padding: "16px", marginTop: "14px" }}>
          <div style={{ fontWeight: "900" }}>🔍 Search Anything → Generate Proper Video</div>
          <input value={q} onChange={function(e){ setQ(e.target.value); }} placeholder="How to make biryani, How to rebuild SBC 350..." style={inputStyle} />
          <div onClick={superSearch} style={{ background: "#111", color: "white", textAlign: "center", padding: "12px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>🔍 Search →</div>
          {result && result.ok ? <div style={{ marginTop: "12px" }}>
            <div style={{ fontWeight: "900" }}>{result.query}</div>
            <div style={{ fontSize: "12px", color: "#666" }}>Pro: {result.pro ? result.pro.name + " • " + result.pro.trade : ""}</div>
            {result.steps.map(function(s, i){ return <div key={i} style={{ fontSize: "13px", marginTop: "6px", lineHeight: "1.5" }}>{s}</div>; })}
            <div onClick={function(){ generateProperVideo(result.query, result.steps, setVideoUrl); }} style={{ background: "#fe2c55", color: "white", textAlign: "center", padding: "13px", borderRadius: "14px", fontWeight: "900", marginTop: "12px", cursor: "pointer" }}>{generating ? "⏳ Generating Video... " + progress + "%" : "🎬 Generate Proper Video →"}</div>
            {generating ? <div style={{ background: "#eee", height: "8px", borderRadius: "4px", marginTop: "8px" }}><div style={{ width: progress + "%", height: "8px", background: "#fe2c55", borderRadius: "4px" }} /></div> : null}
            {videoUrl ? <div style={{ marginTop: "12px" }}>
              <video controls autoPlay playsInline style={{ width: "100%", borderRadius: "12px", background: "black" }} src={videoUrl} />
              <div style={{ fontSize: "12px", textAlign: "center", marginTop: "6px" }}>✅ Proper Video Generated From Your Search • Plays Like Real Video • Tap Full Screen</div>
              <a href={videoUrl} download="oldhint-video.webm" style={{ display: "block", background: "#111", color: "white", textAlign: "center", padding: "10px", borderRadius: "10px", fontWeight: "800", marginTop: "8px", textDecoration: "none" }}>⬇️ Download Video</a>
            </div> : null}
          </div> : null}
        </div>
        <div style={{ background: "linear-gradient(135deg, #7c3aed, #db2777)", borderRadius: "20px", padding: "16px", marginTop: "12px" }}>
          <div style={{ fontWeight: "900" }}>📄 PDF → Proper Video</div>
          <textarea value={pdfText} onChange={function(e){ setPdfText(e.target.value); }} placeholder="Paste PDF text here..." style={{ width: "100%", minHeight: "80px", padding: "12px", borderRadius: "12px", border: "none", marginTop: "8px", fontSize: "14px", color: "black", boxSizing: "border-box" }} />
          <div onClick={function(){ if (!pdfText) return; const steps = ["Safety first", "Prepare tools", "Main work from PDF: " + pdfText.slice(0, 120), "Test slowly", "Save to Vault"]; generateProperVideo("Video from PDF: " + pdfText.slice(0, 40), steps, setPdfVideoUrl); }} style={{ background: "white", color: "black", textAlign: "center", padding: "12px", borderRadius: "14px", fontWeight: "900", marginTop: "8px", cursor: "pointer" }}>🎬 Generate Video From PDF →</div>
          {pdfVideoUrl ? <video controls autoPlay style={{ width: "100%", borderRadius: "12px", marginTop: "10px", background: "black" }} src={pdfVideoUrl} /> : null}
        </div>
        <div style={{ textAlign: "center", fontSize: "11px", color: "#666", marginTop: "16px" }}>Proper Video = Real video file (webm) generated from your search words, with scenes, title, steps, progress. Plays in real player. To get filmed video of real person cooking / real engine, we need a Video AI API (Runway / Veo) or a real filmed MP4 upload. This generator is the first step that works today with no API key.</div>
      </div>
    </div>
  );
}
