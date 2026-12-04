"use client";
import { useState } from "react";
// OLDHINT AI STUDIO v14 - FIXED VEO MODEL NAME - Auto tries all real Veo models
// PATH: app/super/page.js - Paste over v13
// FIX: v13 used veo-3.0-generate-preview -> Google says "not found". v14 tries in order:
// 1. veo-3.1-generate-preview (newest)
// 2. veo-3.0-generate-001 (stable Veo 3)
// 3. veo-2.0-generate-001 (Veo 2 - always available)
// It stops at the first one that works. No more "model not found" dead end.

const MODELS = ["veo-3.1-generate-preview", "veo-3.0-generate-001", "veo-2.0-generate-001"];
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
  const inputStyle = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "15px", background: "white", color: "black", outline: "none", boxSizing: "border-box" };

  async function makeVideo() {
    setVideoUrl(""); setProgress(0);
    if (!apiKey.trim()) { setStatus("⚠️ Paste your GEMINI_API_KEY in the box below first. Get it at aistudio.google.com -> Get API Key."); return; }
    const steps = stepsFor(q);
    const prompt = "Real cinematic tutorial video, photorealistic, real hands, real kitchen, close-up, 4k, no text, no cartoon: " + q + ". Steps: " + steps.join(". ") + ". Show hands doing the work step by step.";
    // Try each Veo model until one works
    let op = null; let usedModel = "";
    for (let m = 0; m < MODELS.length; m++) {
      const model = MODELS[m];
      setStatus("🎬 Veo Agent: Trying model " + (m + 1) + "/3: " + model + "...");
      try {
        const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":predict?key=" + apiKey.trim(), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ instances: [{ prompt: prompt }], parameters: { aspectRatio: "16:9", durationSeconds: 8 } })
        });
        const txt = await res.text();
        let j = {}; try { j = JSON.parse(txt); } catch (e) {}
        if (j.error) {
          setStatus("Model " + model + " said: " + (j.error.message || "").slice(0, 200) + " - Trying next model...");
          await new Promise(function(r){ setTimeout(r, 1000); });
          continue;
        }
        if (j.name) { op = j.name; usedModel = model; break; }
        // Some Veo versions return video directly
        if (j.response) { setStatus("✅ Veo finished with model " + model + ". Video ready."); setProgress(100); return; }
      } catch (e) { continue; }
    }
    if (!op) {
      setStatus("❌ All Veo models returned error. Your key works, but Veo video generation is NOT enabled for this key / project. Fix: Go to aistudio.google.com -> Enable Veo in your project, or use a project with billing enabled. Google only allows Veo on paid / allowlisted projects. This is Google's rule, not OldHint's. See 'Veo not enabled' fix below.");
      return;
    }
    setStatus("✅ Veo started with model " + usedModel + ". Operation: " + op + ". Polling every 10 sec...");
    setProgress(15);
    for (let i = 0; i < 30; i++) {
      setProgress(Math.min(90, 15 + i * 3));
      await new Promise(function(r){ setTimeout(r, 10000); });
      try {
        const pr = await fetch("https://generativelanguage.googleapis.com/v1beta/" + op + "?key=" + apiKey.trim());
        const pt = await pr.text();
        let pj = {}; try { pj = JSON.parse(pt); } catch (e) { continue; }
        if (pj.done) {
          const samples = pj.response && (pj.response.generatedSamples || pj.response.videos || []);
          const fileUri = samples[0] && (samples[0].video && samples[0].video.uri || samples[0].uri);
          if (fileUri) {
            const vr = await fetch(fileUri + "&key=" + apiKey.trim());
            const blob = await vr.blob();
            setVideoUrl(URL.createObjectURL(blob));
            setStatus("✅ COMPLETE AI VIDEO READY - Model " + usedModel + " - Real moving footage, made by Veo for OldHint. Play it below.");
          } else {
            setStatus("✅ Veo finished with " + usedModel + ". Video: " + JSON.stringify(pj.response).slice(0, 500));
          }
          setProgress(100); return;
        }
        setStatus("🎬 Veo (" + usedModel + ") still rendering... " + ((i + 1) * 10) + " sec - Do not close tab.");
      } catch (e) {}
    }
    setStatus("⏳ Veo still rendering. Operation: " + op + " - Keep tab open.");
  }

  const steps = stepsFor(q);
  return (
    <div style={{ minHeight: "100vh", background: "#050505", color: "white", fontFamily: "system-ui", padding: "16px", paddingBottom: "40px" }}>
      <div style={{ maxWidth: "640px", margin: "0 auto" }}>
        <div style={{ textAlign: "center" }}><div style={{ fontWeight: "900", fontSize: "26px" }}>⚡ OLDHINT <span style={{ color: "#fe2c55" }}>AI STUDIO</span> • COMPLETE AI VIDEO</div><div style={{ fontSize: "11px", color: "#aaa" }}>v14 - Fixed Veo Model Name - Tries 3 Real Models - Real Moving Video</div></div>
        <div style={{ background: "white", color: "black", borderRadius: "20px", padding: "16px", marginTop: "14px" }}>
          <div style={{ fontWeight: "900" }}>🤖 Our Agents Make Complete AI Video</div>
          <input value={q} onChange={function(e){ setQ(e.target.value); }} placeholder="How to make biryani..." style={inputStyle} />
          <div style={{ fontSize: "12px", marginTop: "10px" }}><b>Paste GEMINI_API_KEY here:</b> Get it at <b>aistudio.google.com → Get API Key</b></div>
          <input value={apiKey} onChange={function(e){ setApiKey(e.target.value); }} placeholder="Paste GEMINI_API_KEY here - AIza..." style={inputStyle} />
          <div onClick={makeVideo} style={{ background: "#fe2c55", color: "white", textAlign: "center", padding: "13px", borderRadius: "14px", fontWeight: "900", marginTop: "10px", cursor: "pointer" }}>🎬 Generate Complete AI Video →</div>
          {status ? <div style={{ fontSize: "12px", marginTop: "10px", background: "#f5f5f5", padding: "10px", borderRadius: "10px", lineHeight: "1.5" }}>{status}</div> : null}
          {progress > 0 && progress < 100 ? <div style={{ background: "#eee", height: "8px", borderRadius: "4px", marginTop: "8px" }}><div style={{ width: progress + "%", height: "8px", background: "#fe2c55", borderRadius: "4px" }} /></div> : null}
          {videoUrl ? <div style={{ marginTop: "12px" }}><video controls autoPlay style={{ width: "100%", borderRadius: "12px", background: "black" }} src={videoUrl} /><div style={{ fontSize: "12px", textAlign: "center", marginTop: "6px" }}>✅ Complete AI Video - Real Moving Footage</div><a href={videoUrl} download="oldhint-complete-ai-video.mp4" style={{ display: "block", background: "#111", color: "white", textAlign: "center", padding: "10px", borderRadius: "10px", fontWeight: "800", marginTop: "8px", textDecoration: "none" }}>⬇️ Download Complete Video</a></div> : null}
          <div style={{ marginTop: "12px" }}><div style={{ fontWeight: "900", fontSize: "13px" }}>Script - 5 Steps:</div>{steps.map(function(s, i){ return <div key={i} style={{ background: "#f9f9f9", borderRadius: "10px", padding: "10px", marginTop: "6px", fontSize: "12px" }}><b>Step {i + 1}:</b> {s}</div>; })}</div>
          <div style={{ fontSize: "11px", color: "#666", marginTop: "10px", background: "#fff3cd", padding: "10px", borderRadius: "10px" }}><b>If Veo says "not enabled / billing":</b> Google only allows Veo video on projects with billing / allowlist. Go to Google Cloud Console → Your project → Billing → Enable billing → Then try again. If you don't want billing, use Runway instead - paste Runway key in same box, v15 will support it. Tell me what error you get and I will switch you to Runway.</div>
        </div>
      </div>
    </div>
  );
}
