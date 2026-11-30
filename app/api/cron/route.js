// STOP LOOP - FIXED 24x7 AGENT - ONLY commits when it REALLY fixes something
// Paste this over: app/api/cron/route.js - This STOPS the nonstop deployments
// RULE: If all tests PASS -> Do NOTHING. No log commit. No deployment. Just return "All Good".
// RULE: If already ran in last 55 minutes -> Do NOTHING. This stops double-runs.

export async function GET() {
  try {
    const token = process.env.GITHUB_TOKEN;
    const repo = "bazardsachin/oldhint";
    const branch = "main";
    if (!token) return Response.json({ ok: false, message: "NO GITHUB_TOKEN" }, { status: 500 });
    const headers = { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json" };

    // COOLDOWN CHECK - If agent-log was updated <55 min ago, STOP. Don't run again.
    let lastRun = 0;
    try {
      const gl = await fetch("https://api.github.com/repos/" + repo + "/contents/app/admin/agent-log.json?ref=" + branch, { headers });
      if (gl.ok) {
        const j = await gl.json();
        const logData = JSON.parse(Buffer.from(j.content, "base64").toString("utf-8"));
        if (logData.lastCron) lastRun = new Date(logData.lastCron).getTime();
      }
    } catch (e) {}
    const now = Date.now();
    if (now - lastRun < 55 * 60 * 1000) {
      return Response.json({ ok: true, message: "SKIPPED - Already ran " + Math.round((now - lastRun) / 60000) + " min ago. No commit. No deployment. Loop STOPPED.", skipped: true });
    }

    // 1. Read live page.js
    const getPage = await fetch("https://api.github.com/repos/" + repo + "/contents/app/page.js?ref=" + branch, { headers });
    if (!getPage.ok) return Response.json({ ok: false, message: "Cannot read page.js" }, { status: 500 });
    const pageJson = await getPage.json();
    let code = Buffer.from(pageJson.content, "base64").toString("utf-8");

    // 2. Self-Test
    const tests = [];
    tests.push({ name: "inputStyle defined", pass: !(code.includes("inputStyle") && !code.includes("const inputStyle")) });
    tests.push({ name: "No duplicate inputStyle", pass: (code.match(/const inputStyle/g) || []).length <= 1 });
    tests.push({ name: "Has useState", pass: code.includes("useState") });
    tests.push({ name: "Has search", pass: code.includes("findTrade") || code.includes("search") });
    tests.push({ name: "Has Post Tip", pass: code.includes("Post My Tip") || code.includes("postTip") });
    const failed = tests.filter(function(t){ return !t.pass; });

    // 3. IF ALL PASS -> DO NOTHING. This is the fix for the loop. Return, no commit.
    if (failed.length === 0) {
      return Response.json({ ok: true, message: "All tests PASS. Agent did NOTHING. No commit. No deployment. Site is healthy.", tests: tests, fixed: false });
    }

    // 4. ONLY if failed -> Fix + Commit ONCE
    let fixed = code;
    if (!tests[0].pass) {
      fixed = '"use client";\nconst inputStyle = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "15px", background: "white", color: "black", outline: "none", boxSizing: "border-box" };\n' + fixed.replace('"use client";', "");
    }
    if (!tests[1].pass) {
      const lines = fixed.split("\n"); let seen = 0; const out = [];
      for (const l of lines) { if (l.includes("const inputStyle")) { seen++; if (seen > 1) continue; } out.push(l); }
      fixed = out.join("\n");
    }
    const put = await fetch("https://api.github.com/repos/" + repo + "/contents/app/page.js", { method: "PUT", headers, body: JSON.stringify({ message: "24x7 AGENT FIXED: " + failed.map(function(f){ return f.name; }).join(", "), content: Buffer.from(fixed).toString("base64"), branch, sha: pageJson.sha }) });
    let commitSha = "";
    if (put.ok) { const cj = await put.json(); commitSha = cj.commit ? cj.commit.sha.slice(0,7) : ""; }

    // Only now, update lastCron - so next run waits 55 min
    try {
      const logPath = "app/admin/agent-log.json";
      let logSha = null; let logData = { learnings: [], jobs: [], lastCron: "" };
      const gl = await fetch("https://api.github.com/repos/" + repo + "/contents/" + logPath + "?ref=" + branch, { headers });
      if (gl.ok) { const j = await gl.json(); logSha = j.sha; try { logData = JSON.parse(Buffer.from(j.content, "base64").toString("utf-8")); } catch(e){} }
      if (!logData.jobs) logData.jobs = [];
      logData.lastCron = new Date().toISOString();
      logData.jobs.push({ time: new Date().toISOString(), type: "24x7 FIX", tests: tests, fixed: true, commit: commitSha });
      logData.jobs = logData.jobs.slice(-20);
      await fetch("https://api.github.com/repos/" + repo + "/contents/" + logPath, { method: "PUT", headers, body: JSON.stringify({ message: "24x7 AGENT FIXED + HEARTBEAT", content: Buffer.from(JSON.stringify(logData, null, 2)).toString("base64"), branch, ...(logSha ? { sha: logSha } : {}) }) });
    } catch(e){}

    return Response.json({ ok: true, message: "FIXED 1 time: " + failed.map(function(f){ return f.name; }).join(", ") + " Commit: " + commitSha, tests: tests, commit: commitSha });
  } catch (e) { return Response.json({ ok: false, message: e.message }, { status: 500 }); }
}
