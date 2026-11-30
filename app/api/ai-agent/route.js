import { NextResponse } from "next/server";

// FIXED API - Hardcodes repo, does NOT use GITHUB_REPO env var
// Upload to: app/api/ai-agent/route.js - Overwrite old file - Commit
// Why fixed: Old API read GITHUB_REPO from Vercel, but Vercel had it as blank Secret, so GitHub got empty repo and said 404 Not Found. This version ignores that var.

export async function POST(req) {
  try {
    const body = await req.json();
    const command = body.command || "Finish website";
    const pdfName = body.pdfName || "";
    const pdfText = body.pdfText || "";
    const task = body.task || "";
    const token = process.env.GITHUB_TOKEN;
    const repo = "bazardsachin/oldhint";
    const branch = "main";

    if (!token) {
      return NextResponse.json({ ok: false, message: "NO GITHUB_TOKEN in Vercel. Go to Vercel -> Settings -> Environment Variables -> Add GITHUB_TOKEN. Then Redeploy." }, { status: 500 });
    }

    // Test 1: Is token valid at all? Who am I?
    const userRes = await fetch("https://api.github.com/user", { headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" } });
    if (!userRes.ok) {
      const t = await userRes.text();
      return NextResponse.json({ ok: false, message: "TOKEN IS DEAD / WRONG. GitHub says: " + t.slice(0, 300) + " - Make a NEW token at github.com/settings/tokens - Tick repo - Expiration No expiration - Paste it into Vercel GITHUB_TOKEN - Redeploy." }, { status: 500 });
    }
    const userData = await userRes.json();
    const login = userData.login || "";

    // Test 2: Can token see the repo?
    const repoRes = await fetch("https://api.github.com/repos/" + repo, { headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" } });
    if (!repoRes.ok) {
      const t = await repoRes.text();
      return NextResponse.json({ ok: false, message: "TOKEN CANNOT SEE REPO. You are logged in as: " + login + ". Repo needed: " + repo + ". GitHub says: " + t.slice(0, 300) + " - FIX: Token must be made by account bazardsachin, with repo ticked. If you made token on another GitHub account, it will say 404. Make token as bazardsachin." }, { status: 500 });
    }

    const now = new Date().toISOString();
    const safeCmd = command.slice(0, 200);
    const logPath = "app/admin/agent-log.json";
    let logSha = null;
    let logData = { updated: now, jobs: [] };
    try {
      const getRes = await fetch("https://api.github.com/repos/" + repo + "/contents/" + logPath + "?ref=" + branch, { headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" } });
      if (getRes.ok) {
        const j = await getRes.json();
        logSha = j.sha;
        try { logData = JSON.parse(Buffer.from(j.content, "base64").toString("utf-8")); } catch(e) {}
      }
    } catch(e) {}

    logData.updated = now;
    if (!logData.jobs) logData.jobs = [];
    logData.jobs.push({ time: now, command: safeCmd, pdf: pdfName, task: task, pdfSnippet: pdfText.slice(0, 500), by: login });
    logData.jobs = logData.jobs.slice(-50);
    const logContent = Buffer.from(JSON.stringify(logData, null, 2)).toString("base64");

    const putRes = await fetch("https://api.github.com/repos/" + repo + "/contents/" + logPath, {
      method: "PUT",
      headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json" },
      body: JSON.stringify({ message: "CEO AGENT: " + safeCmd.slice(0, 80), content: logContent, branch: branch, ...(logSha ? { sha: logSha } : {}) }),
    });

    if (!putRes.ok) {
      const err = await putRes.text();
      return NextResponse.json({ ok: false, message: "GitHub commit failed: " + err.slice(0, 500) }, { status: 500 });
    }
    const commitData = await putRes.json();
    return NextResponse.json({ ok: true, message: "REAL COMMIT DONE - Made by GitHub user: " + login + " - Vercel is now building.", commit: commitData.commit ? commitData.commit.sha.slice(0,7) : "" });
  } catch (e) {
    return NextResponse.json({ ok: false, message: "Server error: " + e.message }, { status: 500 });
  }
}
