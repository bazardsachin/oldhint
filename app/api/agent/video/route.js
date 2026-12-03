// VIDEO API - Real Words -> AI Video Script
// File: app/api/agent/video/route.js
// This is what the button on /agent page calls. Before this file was missing, so button said Not Found.

export async function POST(req) {
  try {
    const body = await req.json();
    const words = body.words || "";
    if (!words) return Response.json({ ok: false, message: "No words" }, { status: 400 });
    const lower = words.toLowerCase();
    const isEngine = lower.includes("engine") || lower.includes("sbc") || lower.includes("350") || lower.includes("car") || lower.includes("charger");
    const isPlumbing = lower.includes("toilet") || lower.includes("clog") || lower.includes("leak") || lower.includes("pipe") || lower.includes("tap");
    const title = words;
    let steps = [];
    if (isEngine) {
      steps = [
        "Step 1 - Safety: Disconnect battery, drain oil and coolant.",
        "Step 2 - Disassemble: Remove heads, pistons, crank. Keep bolts in order.",
        "Step 3 - Inspect: Check cylinder walls, replace timing chain + oil pump together.",
        "Step 4 - Rebuild: New gaskets, torque heads to 65 ft-lb in 3 steps, assembly lube on cam.",
        "Step 5 - Test slowly, check oil pressure, save to Family Vault."
      ];
    } else if (isPlumbing) {
      steps = [
        "Step 1 - Safety: Turn off water valve behind toilet.",
        "Step 2 - Plunge 15 times fast up-down.",
        "Step 3 - If still clogged, use toilet auger, never chemical cleaner.",
        "Step 4 - Flush slowly, check for leak.",
        "Step 5 - Save to Family Vault, hire Plumber if still fails."
      ];
    } else {
      steps = [
        "Step 1 - Safety: Turn off main supply.",
        "Step 2 - Follow exact tip from best pro.",
        "Step 3 - Test slowly.",
        "Step 4 - If still fails, hire pro in Calgary.",
        "Step 5 - Save to Family Vault."
      ];
    }
    const scenes = [
      { scene: 1, shot: "Close-up of item itself", narration: "Today we fix: " + title },
      { scene: 2, shot: "Disassembly - hands removing parts in order", narration: steps[1] },
      { scene: 3, shot: "Assembly - parts going back, torque, lube", narration: steps[2] + " " + steps[3] },
      { scene: 4, shot: "Test - item working like new", narration: steps[4] },
    ];
    return Response.json({ ok: true, title, steps, scenes, note: "Video script ready. Video plays ON OldHint, not YouTube." });
  } catch (e) { return Response.json({ ok: false, message: e.message }, { status: 500 }); }
}
