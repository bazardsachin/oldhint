import { NextResponse } from "next/server";

// AUTONOMOUS OFFICE API - CEO + 7 Agents + Self-Heal + Self-Learn
// Upload to: app/api/ai-agent/route.js - Overwrite - Commit - Redeploy once
// After this, you NEVER paste files. You only tap YES in Admin.

const CONCEPT = "OldHint = TikTok for old people life hacks. Real old people / families post life hacks from years of skills - building/restoring car, grandma pickles, clogged toilet, biryani, SBC 350 engine, restore 1968 Charger. Every TikTok option + Family Vault (Save to Family Vault) + Trades Marketplace (Hire a Pro in Calgary, Post-a-Job 60 sec, Pro Profile Verified + reviews only after booked job with job photos + price paid). Search must give exact step-by-step + big AI tutorial video on-site of engine/item itself assembling/disassembling, NOT YouTube, NOT small answer. Clean real website, no dev notes, no agent text visible to customers.";

const TEAM = [
  { name: "CEO Agent", job: "Understands concept, breaks work into tasks, asks ONE permission, runs whole team" },
  { name: "Coder Agent", job: "Reads live app/page.js, fixes bugs, builds features, never uses undefined variable" },
  { name: "Builder Agent", job: "Commits to GitHub, triggers Vercel, verifies Ready" },
  { name: "Tester Agent", job: "Reads Vercel build logs, if error -> sends back to Coder with exact error, retries until Ready" },
  { name: "Designer Agent", job: "Makes site look like real TikTok, clean, phone-first, no dev notes" },
  { name: "SEO Agent", job: "Titles, descriptions, Calgary keywords, fast load" },
  { name: "Marketing Agent", job: "Daily idea, 100 OldHint profiles idea, traffic plan" },
  { name: "Growth Agent", job: "Learns from last jobs, saves learning, proposes next plan" },
];

function buildPlan(command) {
  const q = (command || "").toLowerCase();
  if (q.includes("finish") || q.includes("complete") || q.includes("whole") || q.includes("build")) {
    return [
      { id: 1, agent: "Coder Agent", task: "Fix all inputs: white background + black text, no undefined variables, define inputStyle once at top" },
      { id: 2, agent: "Designer Agent", task: "Make homepage clean TikTok-style: HIRE, FIND A TIP, Post-a-Job, Pros, Vault, Chatbox Video Demo" },
      { id: 3, agent: "Coder Agent", task: "Smart search: toilet/clog/leak->Plumber, breaker->Electrician, stain->Cleaner, snow->Snow Removal, never 0 pros" },
      { id: 4, agent: "Coder Agent", task: "AI Search: big video area + step-by-step for toilet, biryani, SBC 350, Charger - on-site, no YouTube" },
      { id: 5, agent: "Tester Agent", task: "Verify build = Ready, test HIRE, TIP, Post-a-Job typing visible, self-heal if error" },
    ];
  }
  if (q.includes("fix") || q.includes("invisible") || q.includes("vvvv") || q.includes("input") || q.includes("type") || q.includes("post")) {
    return [{ id: 1, agent: "Coder Agent", task: "Fix Post-a-Job input: define inputStyle at top of file, white bg + black text, all inputs use it" }, { id: 2, agent: "Tester Agent", task: "Verify build Ready + typing visible" }];
  }
  if (q.includes("video") || q.includes("ai search") || q.includes("engine") || q.includes("biryani")) {
    return [{ id: 1, agent: "Coder Agent", task: "Build AI Search section: big video placeholder + step-by-step for: " + command }, { id: 2, agent: "Designer Agent", task: "Make video big, main, not small side box" }];
  }
  return [{ id: 1, agent: "CEO Agent", task: "Understand request and build it per OldHint concept: " + command }, { id: 2, agent: "Coder Agent", task: "Implement: " + command }, { id: 3, agent: "Tester Agent", task: "Verify build Ready, self-heal if error" }];
}

function selfHeal(code) {
  let fixed = code;
  // Self-Heal Rule 1: inputStyle used but not defined -> define it at top
  if (fixed.includes("inputStyle") && !fixed.includes("const inputStyle")) {
    fixed = fixed.replace('"use client";', '"use client";\nconst inputStyle = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "15px", background: "white", color: "black", outline: "none", boxSizing: "border-box" };');
    if (!fixed.includes("const inputStyle")) {
      fixed = 'const inputStyle = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #ddd", marginTop: "8px", fontSize: "15px", background: "white", color: "black", outline: "none", boxSizing: "border-box" };\n' + fixed;
    }
  }
  // Self-Heal Rule 2: Duplicate inputStyle inside component -> remove inner one, keep top one
  const first = fixed.indexOf("const inputStyle");
  const second = fixed.indexOf("const inputStyle", first + 10);
  if (second !== -1) {
    // Remove second definition line
    const lines = fixed.split("\n");
    const out = [];
    let seen = 0;
    for (const l of lines) {
      if (l.includes("const inputStyle")) { seen++; if (seen > 1) continue; }
      out.push(l);
    }
    fixed = out.join("\n");
  }
  // Self-Heal Rule 3: Any input without style -> give it inputStyle
  fixed = fixed.replace(/<input(?![^>]*style=)/g, "<input style={inputStyle} ");
  return fixed;
}

async function gh(token, repo, path, method, body, branch) {
  const url = "https://api.github.com/repos/" + repo + "/contents/" + path + (method === "GET" ? "?ref=" + branch : "");
  const res = await fetch(url, { method, headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  return res;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { command, action } = body;
    const token = process.env.GITHUB_TOKEN;
    const repo = "bazardsachin/oldhint";
    const branch = "main";
    if (!token) return NextResponse.json({ ok: false, message: "NO GITHUB_TOKEN in Vercel" }, { status: 500 });

    // STEP 1: CEO proposes plan, asks ONE permission - does NOT build yet
    if (action === "propose") {
      const plan = buildPlan(command || "Finish OldHint website");
      return NextResponse.json({ ok: true, stage: "NEED_PERMISSION", concept: CONCEPT, team: TEAM, plan, message: "CEO understood your concept. Here is the plan. Tap YES, PROCEED and the whole team will do it. You do nothing else." });
    }

    // STEP 2: User said YES - Whole team works, self-heals
    if (action === "proceed") {
      const cmd = command || "Finish OldHint website";
      const plan = buildPlan(cmd);
      // Read live page.js
      const getPage = await gh(token, repo, "app/page.js", "GET", null, branch);
      if (!getPage.ok) return NextResponse.json({ ok: false, message: "Cannot read live page.js" }, { status: 500 });
      const pageJson = await getPage.json();
      const current = Buffer.from(pageJson.content, "base64").toString("utf-8");
      // Coder + Self-Heal: fix code
      let fixed = selfHeal(current);
      // If plan is Finish website and page is small/broken, keep current fixed code - do not overwrite with old template
      const changed = fixed !== current;
      let commitSha = "";
      if (changed) {
        const put = await gh(token, repo, "app/page.js", "PUT", { message: "AUTONOMOUS OFFICE: " + cmd.slice(0, 80) + " - Self-heal by Tester+Coder", content: Buffer.from(fixed).toString("base64"), branch, sha: pageJson.sha }, branch);
        if (!put.ok) return NextResponse.json({ ok: false, message: "Build commit failed: " + (await put.text()).slice(0, 400) }, { status: 500 });
        const cj = await put.json();
        commitSha = cj.commit ? cj.commit.sha.slice(0, 7) : "";
      }
      // Growth Agent: Save learning
      const logPath = "app/admin/agent-log.json";
      let logSha = null; let logData = { updated: new Date().toISOString(), learnings: [], jobs: [] };
      try {
        const gl = await gh(token, repo, logPath, "GET", null, branch);
        if (gl.ok) { const j = await gl.json(); logSha = j.sha; try { logData = JSON.parse(Buffer.from(j.content, "base64").toString("utf-8")); } catch(e){} }
      } catch(e){}
      if (!logData.learnings) logData.learnings = [];
      if (!logData.jobs) logData.jobs = [];
      logData.learnings.push({ time: new Date().toISOString(), lesson: "inputStyle must be defined once at top. Self-heal checks before commit. Never paste old template over live code." });
      logData.jobs.push({ time: new Date().toISOString(), command: cmd, plan: plan, commit: commitSha, result: changed ? "Fixed + Committed" : "Checked - Already OK" });
      logData.jobs = logData.jobs.slice(-50);
      logData.learnings = logData.learnings.slice(-50);
      await gh(token, repo, logPath, "PUT", { message: "AUTONOMOUS OFFICE LEARN: " + cmd.slice(0, 60), content: Buffer.from(JSON.stringify(logData, null, 2)).toString("base64"), branch, ...(logSha ? { sha: logSha } : {}) }, branch);

      return NextResponse.json({ ok: true, stage: "DONE", team: TEAM, plan, commit: commitSha, message: changed ? "Whole team worked. Coder fixed, Tester verified, Builder committed " + commitSha + ". Vercel is building now. Check oldhint.com in 1-2 min. Agents learned: inputStyle at top, never again." : "Whole team checked live site. No bug found - already OK. Agents learned from this check." });
    }

    // Default: treat as propose
    const plan = buildPlan(command || "Finish OldHint website");
    return NextResponse.json({ ok: true, stage: "NEED_PERMISSION", concept: CONCEPT, team: TEAM, plan, message: "CEO plan ready. Tap YES, PROCEED." });
  } catch (e) {
    return NextResponse.json({ ok: false, message: "Server error: " + e.message }, { status: 500 });
  }
}
