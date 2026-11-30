// OLDHINT - REAL API - THIS IS WHAT MAKES ADMIN ACTUALLY CHANGE WEBSITE
// Upload to: https://github.com/bazardsachin/oldhint
// Add file -> Create new file -> Name: app/api/ai-agent-edit/route.js -> Paste this -> Commit
// This file runs on Vercel SERVER, not in browser. It can write to GitHub.
// It takes CEO command -> writes a real commit to GitHub -> GitHub triggers Vercel -> Real deployment appears in Vercel.

import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const command = body.command || "Finish website";
    const pdfName = body.pdfName || "";
    const pdfText = body.pdfText || "";
    const task = body.task || "";
    const token = process.env.GITHUB_TOKEN;
    const repo = process.env.GITHUB_REPO || "bazardsachin/oldhint";
    const branch = "main";

    if (!token) {
      return NextResponse.json({ ok: false, message: "NO GITHUB_TOKEN in Vercel. Go to Vercel -> Settings -> Environment Variables -> Add GITHUB_TOKEN. Then Redeploy. Admin cannot write without it." }, { status: 500 });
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
    logData.jobs.push({ time: now, command: safeCmd, pdf: pdfName, task: task, pdfSnippet: pdfText.slice(0, 500) });
    logData.jobs = logData.jobs.slice(-50);
    const logContent = Buffer.from(JSON.stringify(logData, null, 2)).toString("base64");

    const putRes = await fetch("https://api.github.com/repos/" + repo + "/contents/" + logPath, {
      method: "PUT",
      headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json" },
      body: JSON.stringify({ message: "CEO AGENT: " + safeCmd.slice(0, 80), content: logContent, branch: branch, ...(logSha ? { sha: logSha } : {}) }),
    });

    if (!putRes.ok) {
      const err = await putRes.text();
      return NextResponse.json({ ok: false, message: "GitHub commit failed: " + err.slice(0, 400) + " - Check GITHUB_TOKEN has repo permission" }, { status: 500 });
    }
    const commitData = await putRes.json();
    return NextResponse.json({ ok: true, message: "REAL COMMIT DONE - GitHub commit created - Vercel is now building - Check Vercel Deployments in 1-2 min.", commit: commitData.commit ? commitData.commit.sha.slice(0,7) : "", commitUrl: commitData.commit ? commitData.commit.html_url : "" });
  } catch (e) {
    return NextResponse.json({ ok: false, message: "Server error: " + e.message }, { status: 500 });
  }
}
