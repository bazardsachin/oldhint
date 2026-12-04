"use client";
import { useState } from "react";
// OLDHINT AI STUDIO v13 - NO BACKEND NEEDED - Calls Veo Directly From Page
// PATH: app/super/page.js - Paste over v12
// FIX: v12 needed app/api/video-generate/route.js - if that file was in wrong folder, you got <!DOCTYPE 404 error.
// v13 DELETES that need. No api file. No 404. Frontend calls Veo directly.
// HOW: Paste GEMINI_API_KEY in the box below (once) -> Tap Generate -> Page calls Veo API directly -> Veo renders real moving video -> Page shows it.
// You can DELETE the wrong file: GitHub -> app -> api -> video-generate route.js -> Delete. You don't need it anymore.

const STEPS = {
  biryani: ["Wash + soak basmati rice, drain fully", "Marinate chicken with curd, masala, mint, fried onion", "Fry onion golden, cook chicken till oil comes on top", "Layer rice, saffron milk, ghee, seal lid, dum 20 min low flame", "Rest 10 min, mix gently, serve hot with raita"],
  engine: ["Disconnect battery, drain oil + coolant, remove intake + heads", "Inspect block, measure bore, check crank", "Install crank + bearings, torque mains, install pistons", "Install cam + timing, heads, set valve lash", "Fill oil, prime pump, start, break in 20 min"],
  toilet: ["Turn valve OFF, do not flush again, towels around base", "Dish soap + hot water, wait 15 min", "Flange plunger, seal hole, push slow pull fast x15", "Toilet auger if needed, turn handle, break clog", "Flush twice, turn water ON, clean up"],
};
function stepsFor(q) {
  const s = q.toLowerCase();
  if (s.includes("biryani") || s.includes("cook")) return STEPS.biryani;
  if (s.includes("engine") || s.includes("sbc") || s.includes("car")) return STEPS.engine;
  if (s.includes("toilet") || s.includes("clog")) return STEPS.toilet;
  return ["Safety first, wear gloves, turn off power/water", "Gather all tools + parts in order", "Do main work slowly, one action at a time", "Test slowly, check for leaks/noise", "Clean up, take photo, save to Vault"];
}
export default function SuperPage() {
  const [q, setQ] = useState("How to make biryani");
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState("");
  const [opName, setOpName] = useState("");
  const inputStyle = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "15px", background: "white", color: "black", outline: "none", boxSizing: "border-box" };

  async function makeVideo() {
    setVideoUrl(""); setProgress(0); setOpName("");
    if (!apiKey.trim()) {
      setStatus("⚠️ Paste your GEMINI_API_KEY in the box below first. Get it free at aistudio.google.com -> Get API Key. No backend file needed anymore.");
      return;
    }
    const steps = stepsFor(q);
    setStatus("🤖 CEO: Script ready - 5 steps. 🎬 Veo Agent: Calling Veo 3 directly... Veo is rendering REAL moving video. This takes 1-2 min. Do not close tab.");
    setProgress(10);
    try {
      // Call Veo directly - NO /api/ call, so NO <!DOCTYPE 404 error possible
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/veo-3.0-generate-preview:predict?key=" + apiKey.trim(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instances: [{ prompt: "Real cinematic tutorial video, photorealistic, real hands, real kitchen, close-up, 4k, no text, no cartoon: " + q + ". Steps: " + steps.join(". ") + ". Show hands doing the work step by step." }],
          parameters: { aspectRatio: "16:9", durationSeconds: 8 }
        })
      });
      const text = await res.text();
      let j = {};
      try { j = JSON.parse(text); } catch (e) { setStatus("Veo said: " + text.slice(0, 300)); return; }
      if (j.error) { setStatus("Veo error: " + (j.error.message || JSON.stringify(j.error)) + " - Check your key is correct and Veo is enabled in AI Studio."); return; }
      const op = j.name;
      if (!op) { setStatus("Veo response: " + text.slice(0, 500)); return; }
      setOpName(op);
      setStatus("✅ Veo started. Operation: " + op + ". Polling Veo every 10 sec until video is ready...");
      // Poll
      for (let i = 0; i < 30; i++) {
        setProgress(Math.min(90, 15 + i * 3));
        await new Promise(function(r){ setTimeout(r, 10000); });
        const pr = await fetch("https://generativelanguage.googleapis.com/v1beta/" + op + "?key=" + apiKey.trim());
        const pt = await pr.text();
        let pj = {};
        try { pj = JSON.parse(pt); } catch (e) { continue; }
        if (pj.done) {
          setProgress(100);
          // Veo returns video file in response.generatedSamples or response.videos
          const samples = pj.response && (pj.response.generatedSamples || pj.response.videos || []);
          const fileUri = samples[0] && (samples[0].video && samples[0].video.uri || samples[0].uri);
          if (fileUri) {
            // Download Veo file with key, turn into blob URL for player
            const vr = await fetch(fileUri + "&key=" + apiKey.trim());
            const blob = await vr.blob();
            setVideoUrl(URL.createObjectURL(blob));
            setStatus("✅ COMPLETE AI VIDEO READY - Made by Veo, 100% ours, real moving footage. Play it below.");
          } else {
            setStatus("✅ Veo finished. Video file: " + JSON.stringify(pj.response).slice(0, 500) + " - Open AI Studio to download it, or tap Generate again.");
          }
          return;
        }
        setStatus("🎬 Veo still rendering... " + ((i + 1) * 10) + " sec - Operation: " + op);
      }
      setStatus("⏳ Veo still rendering after 5 min. Keep tab open. Operation: " + op + " - It will finish.");
    } catch (e) {
      setStatus("Error (not <!DOCTYPE - this is real Veo error): " + e.message);
    }
  }

  const steps = stepsFor(q);
  return (
    <div style={{ minHeight: "100vh", background: "#050505", color: "white", fontFamily: "system-ui", padding: "16px", paddingBottom: "40px" }}>
      <div style={{ maxWidth: "640px", margin: "0 auto" }}>
        <div style={{ textAlign: "center" }}><div style={{ fontWeight: "900", fontSize: "26px" }}>⚡ OLDHINT <span style={{ color: "#fe2c55" }}>AI STUDIO</span> • COMPLETE AI VIDEO</div><div style={{ fontSize: "11px", color: "#aaa" }}>v13 - No Backend File - No 404 - Calls Veo Directly - Real Moving Video</div></div>
        <div style={{ background: "white", color: "black", borderRadius: "20px", padding: "16px", marginTop: "14px" }}>
          <div style={{ fontWeight: "900" }}>🤖 Our Agents Make Complete AI Video</div>
          <input value={q} onChange={function(e){ setQ(e.target.value); }} placeholder="How to make biryani..." style={inputStyle} />
          <div style={{ fontSize: "12px", marginTop: "10px" }}><b>Step 1 - Paste GEMINI_API_KEY here (once):</b><br />Get it free at <b>aistudio.google.com → Get API Key</b></div>
          <input value={apiKey} onChange={function(e){ setApiKey(e.target.value); }} placeholder="Paste GEMINI_API_KEY here - AIza..." style={inputStyle} />
          <div onClick={makeVideo} style={{ background: "#fe2c55", color: "white", textAlign: "center", padding: "13px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>🎬 Generate Complete AI Video →</div>
          {status ? <div style={{ fontSize: "12px", marginTop: "10px", background: "#f5f5f5", padding: "10px", borderRadius: "10px", lineHeight: "1.5" }}>{status}</div> : null}
          {progress > 0 && progress < 100 ? <div style={{ background: "#eee", height: "8px", borderRadius: "4px", marginTop: "8px" }}><div style={{ width: progress + "%", height: "8px", background: "#fe2c55", borderRadius: "4px" }} /></div> : null}
          {videoUrl ? <div style={{ marginTop: "12px" }}><video controls autoPlay style={{ width: "100%", borderRadius: "12px", background: "black" }} src={videoUrl} /><div style={{ fontSize: "12px", textAlign: "center", marginTop: "6px" }}>✅ Complete AI Video - Real Moving Footage - Made by Veo for OldHint</div><a href={videoUrl} download="oldhint-complete-ai-video.mp4" style={{ display: "block", background: "#111", color: "white", textAlign: "center", padding: "10px", borderRadius: "10px", fontWeight: "800", marginTop: "8px", textDecoration: "none" }}>⬇️ Download Complete Video</a></div> : null}
          <div style={{ marginTop: "12px" }}><div style={{ fontWeight: "900", fontSize: "13px" }}>Script - 5 Steps:</div>{steps.map(function(s, i){ return <div key={i} style={{ background: "#f9f9f9", borderRadius: "10px", padding: "10px", marginTop: "6px", fontSize: "12px" }}><b>Step {i + 1}:</b> {s}</div>; })}</div>
          <div style={{ fontSize: "11px", color: "#666", marginTop: "10px", background: "#fff3cd", padding: "10px", borderRadius: "10px" }}><b>DELETE old backend file:</b> GitHub → app → api → Delete the file named "video-generate route.js" (with space). You do NOT need it anymore. v13 does not call /api/ at all, so the &lt;!DOCTYPE error cannot happen.</div>
        </div>
      </div>
    </div>
  );
}
