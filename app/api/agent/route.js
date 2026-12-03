// LIVING AGENT API - Lives behind oldhint.com
// File: app/api/agent/route.js
// Call: GET /api/agent -> Agent wakes, reads memory, decides, acts, learns, returns report
// This is the agent that does NOT need Boss command for routine work.

import { decideFromExperience, createExperience, learnFromResult, selfAwarenessScore } from "../../../lib/oldhint-agent/core.js";

export async function GET() {
  try {
    const token = process.env.GITHUB_TOKEN;
    const repo = "bazardsachin/oldhint";
    const branch = "main";
    if (!token) return Response.json({ ok: false, message: "NO GITHUB_TOKEN" }, { status: 500 });
    const headers = { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json" };

    // 1. LOAD MEMORY - Agent's own experiences
    let memory = { experiences: [], awareness: 0 };
    let memorySha = null;
    try {
      const g = await fetch("https://api.github.com/repos/" + repo + "/contents/lib/oldhint-agent/memory.json?ref=" + branch, { headers });
      if (g.ok) { const j = await g.json(); memorySha = j.sha; memory = JSON.parse(Buffer.from(j.content, "base64").toString("utf-8")); }
    } catch (e) {}

    // 2. OBSERVE - Read live page.js
    const gp = await fetch("https://api.github.com/repos/" + repo + "/contents/app/page.js?ref=" + branch, { headers });
    if (!gp.ok) return Response.json({ ok: false, message: "Cannot read page.js" }, { status: 500 });
    const pageJson = await gp.json();
    const code = Buffer.from(pageJson.content, "base64").toString("utf-8");

    // 3. DECIDE FROM EXPERIENCE - Task: Check site health
    const task = "check_site_health";
    const decision = decideFromExperience(task, memory.experiences);

    // 4. TEST - Real tests, not guessing
    const hasInputStyle = code.includes("const inputStyle");
    const hasDuplicate = (code.match(/const inputStyle/g) || []).length > 1;
    const healthy = hasInputStyle && !hasDuplicate && code.includes("useState") && code.includes("Post My Tip");
    let actionTaken = "NO_ACTION_HEALTHY";
    let result = "PASS";
    let lesson = "Site healthy. Did nothing. No commit. No deployment.";
    let commitSha = "";

    if (!healthy && decision.shouldAct) {
      // ACT - Fix only what is broken, smallest fix
      let fixed = code;
      if (!hasInputStyle) fixed = '"use client";\nconst inputStyle = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "15px", background: "white", color: "black", outline: "none", boxSizing: "border-box" };\n' + fixed.replace('"use client";', "");
      if (hasDuplicate) {
        const lines = fixed.split("\n"); let seen = 0; const out = [];
        for (const l of lines) { if (l.includes("const inputStyle")) { seen++; if (seen > 1) continue; } out.push(l); }
        fixed = out.join("\n");
      }
      const put = await fetch("https://api.github.com/repos/" + repo + "/contents/app/page.js", { method: "PUT", headers, body: JSON.stringify({ message: "LIVING AGENT: Self-healed from experience", content: Buffer.from(fixed).toString("base64"), branch, sha: pageJson.sha }) });
      if (put.ok) { const cj = await put.json(); commitSha = cj.commit ? cj.commit.sha.slice(0,7) : ""; }
      actionTaken = "SELF_HEALED_PAGE_JS";
      result = "PASS";
      lesson = "Fixed from experience. inputStyle must be defined once.";
    }
    if (!healthy && !decision.shouldAct) {
      actionTaken = "STOPPED_ASK_BOSS";
      result = "FAIL";
      lesson = "Stopped. Failed before. Ask Boss. Do not repeat. Reason: " + decision.reason;
    }

    // 5. LEARN - Save experience, update awareness
    const exp = createExperience(task, actionTaken, result, lesson);
    memory.experiences = learnFromResult(memory.experiences, exp);
    memory.awareness = selfAwarenessScore(memory.experiences);
    memory.lastDecision = { time: new Date().toISOString(), decision: decision, actionTaken, lesson, commit: commitSha };

    // 6. SAVE MEMORY - Only save if we acted OR awareness changed. Healthy + no action = save memory only once per day to avoid loop.
    // To avoid loop: Only commit memory if we FIXED something.
    if (actionTaken !== "NO_ACTION_HEALTHY") {
      await fetch("https://api.github.com/repos/" + repo + "/contents/lib/oldhint-agent/memory.json", { method: "PUT", headers, body: JSON.stringify({ message: "LIVING AGENT: Learned - " + lesson, content: Buffer.from(JSON.stringify(memory, null, 2)).toString("base64"), branch, ...(memorySha ? { sha: memorySha } : {}) }) });
    }

    return Response.json({ ok: true, agent: "OLDHINT-LIVING-AGENT", awareness: memory.awareness, decision: decision, actionTaken, lesson, commit: commitSha, experiencesCount: memory.experiences.length });
  } catch (e) { return Response.json({ ok: false, message: e.message }, { status: 500 }); }
}

// VIDEO FROM REAL WORDS - Turns Boss words into AI Video script for OldHint
// File: app/api/agent/video/route.js - POST { words: "How to rebuild SBC 350" } -> Returns video script
export async function POST(req) {
  try {
    const body = await req.json();
    const words = body.words || "";
    if (!words) return Response.json({ ok: false, message: "No words" }, { status: 400 });
    const isEngine = words.toLowerCase().includes("engine") || words.toLowerCase().includes("sbc") || words.toLowerCase().includes("350");
    const isPlumbing = words.toLowerCase().includes("toilet") || words.toLowerCase().includes("clog") || words.toLowerCase().includes("leak");
    const title = words;
    const steps = isEngine ? [
      "Step 1 - Safety: Disconnect battery, drain oil and coolant.",
      "Step 2 - Disassemble: Remove heads, pistons, crank. Keep bolts in order.",
      "Step 3 - Inspect: Check cylinder walls, replace timing chain + oil pump together.",
      "Step 4 - Rebuild: New gaskets, torque heads to 65 ft-lb in 3 steps, assembly lube on cam.",
      "Step 5 - Test slowly, check oil pressure, save to Family Vault."
    ] : isPlumbing ? [
      "Step 1 - Safety: Turn off water valve behind toilet.",
      "Step 2 - Plunge 15 times fast up-down.",
      "Step 3 - If still clogged, use toilet auger, never chemical cleaner.",
      "Step 4 - Flush slowly, check for leak.",
      "Step 5 - Save to Family Vault, hire Plumber if still fails."
    ] : [
      "Step 1 - Safety: Turn off main supply.",
      "Step 2 - Follow exact tip from best pro.",
      "Step 3 - Test slowly.",
      "Step 4 - If still fails, hire pro in Calgary.",
      "Step 5 - Save to Family Vault."
    ];
    const scenes = [
      { scene: 1, shot: "Close-up of item itself", narration: "Today we fix: " + title },
      { scene: 2, shot: "Disassembly - hands removing parts in order", narration: steps[1] },
      { scene: 3, shot: "Assembly - parts going back, torque, lube", narration: steps[2] + " " + steps[3] },
      { scene: 4, shot: "Test - item working like new", narration: steps[4] },
    ];
    return Response.json({ ok: true, title, steps, scenes, note: "This script is for OldHint AI Video. Video plays ON OldHint, not YouTube. Feed script to your video generator." });
  } catch (e) { return Response.json({ ok: false, message: e.message }, { status: 500 }); }
}
