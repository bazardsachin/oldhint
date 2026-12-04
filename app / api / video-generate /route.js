// OLDHINT COMPLETE AI VIDEO - Backend: Veo Generation
// PATH: app/api/video-generate/route.js - CREATE THIS FILE (New file, not super/page.js)
// WHAT IT DOES: This is the real AI video generator. Frontend sends search -> This API calls Google Veo 3 -> Veo creates REAL moving video from text -> Returns video URL.
// NEED: Vercel Env Var: GEMINI_API_KEY (your Google AI key) or VEO_API_KEY
// WITHOUT KEY: It returns error "NEED_VEO_KEY" - because no free code can create photorealistic moving video. Photos moving is NOT complete AI video. This API is the only real way.

export async function POST(req) {
  try {
    const { q } = await req.json();
    const key = process.env.GEMINI_API_KEY || process.env.VEO_API_KEY;
    if (!key) {
      return Response.json({ ok: false, error: "NEED_VEO_KEY", message: "Paste GEMINI_API_KEY in Vercel -> Settings -> Environment Variables -> Redeploy. Then this API will generate real Veo video." });
    }
    // Veo 3.0 Generate - Real AI video from text prompt
    // Docs: https://ai.google.dev/gemini-api/docs/video
    const prompt = "Real cinematic tutorial video, photorealistic, real hands, real kitchen/garage, close-up, 4k, no text, no cartoon: " + q + ". Show step by step, hands doing the work, real tools, real food/engine.";
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/veo-3.0-generate-preview:predict?key=" + key, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instances: [{ prompt: prompt }],
        parameters: { aspectRatio: "16:9", durationSeconds: 8 }
      })
    });
    const data = await res.json();
    // Veo returns an operation - frontend polls /api/video-generate?operation=...
    // For simplicity, return the operation name - frontend will poll it
    if (data.name) return Response.json({ ok: true, operation: data.name, message: "Veo is generating your complete AI video. Polling..." });
    // If Veo returns video directly (future), return it
    return Response.json({ ok: true, data });
  } catch (e) {
    return Response.json({ ok: false, error: e.message });
  }
}
export async function GET(req) {
  // Poll Veo operation: /api/video-generate?op=operations/xxx
  const op = new URL(req.url).searchParams.get("op");
  const key = process.env.GEMINI_API_KEY || process.env.VEO_API_KEY;
  if (!op || !key) return Response.json({ ok: false, error: "Missing op or key" });
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/" + op + "?key=" + key);
  const data = await res.json();
  return Response.json({ ok: true, data });
}
