import { NextResponse } from "next/server";

async function commitFileToGitHub({ path, message, content, branch = "main" }) {
  const token = process.env.GITHUB_TOKEN;
  const repoFull =
    process.env.GITHUB_REPO ||
    (process.env.GITHUB_OWNER ? `${process.env.GITHUB_OWNER}/oldhint` : "bazardsachin/oldhint");

  if (!token) {
    throw new Error("Missing GITHUB_TOKEN in environment variables.");
  }

  const cleanPath = String(path || "").replace(/^\/+/, "");
  if (!cleanPath || !message || typeof content !== "string") {
    throw new Error("Invalid commit payload: requires path, message, and content.");
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "oldhint-admin-agent",
  };

  let sha;
  const getRes = await fetch(
    `https://api.github.com/repos/${repoFull}/contents/${cleanPath}?ref=${encodeURIComponent(branch)}`,
    { headers, cache: "no-store" }
  );

  if (getRes.ok) {
    const existing = await getRes.json();
    if (existing?.sha) sha = existing.sha;
  } else if (getRes.status !== 404) {
    const errText = await getRes.text();
    throw new Error(`GitHub lookup failed (${getRes.status}): ${errText}`);
  }

  const body = {
    message,
    content: Buffer.from(content, "utf8").toString("base64"),
    branch,
    ...(sha ? { sha } : {}),
  };

  const putRes = await fetch(
    `https://api.github.com/repos/${repoFull}/contents/${cleanPath}`,
    {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );

  const putJson = await putRes.json();
  if (!putRes.ok) {
    throw new Error(`GitHub commit failed (${putRes.status}): ${putJson?.message || "Unknown error"}`);
  }

  return {
    repo: repoFull,
    branch,
    path: cleanPath,
    commit_sha: putJson?.commit?.sha,
    commit_url: putJson?.commit?.html_url,
    file_url: putJson?.content?.html_url,
  };
}

export async function POST(req) {
  try {
    const payload = await req.json();
    const command = String(payload?.command || "").trim();

    if (command.toLowerCase().startsWith("github commit ")) {
      const raw = command.slice("github commit ".length).trim();
      const [filePath, commitMsg, fileContent] = raw.split("::").map((s) => s?.trim());
      const gh = await commitFileToGitHub({
        path: filePath,
        message: commitMsg,
        content: fileContent,
      });
      return NextResponse.json({ status: "completed", output: { action: "github_commit_created", ...gh } });
    }

    return NextResponse.json({ status: "completed", output: { command } });
  } catch (err) {
    return NextResponse.json(
      { status: "failed", error: err instanceof Error ? err.message : "Command failed" },
      { status: 500 }
    );
  }
}
