// OLDHINT LIVING AGENT - Core Brain
// Folder: lib/oldhint-agent/
// This agent does NOT need your command every time. It works from EXPERIENCE.
// How it works: OBSERVE -> REMEMBER -> DECIDE -> ACT -> LEARN -> REMEMBER AGAIN
// It is NOT conscious like a human. It is a learning machine that improves from its own history.
// That is the honest, real version of "smarter than human" for one job: running OldHint.

export const AGENT_VERSION = "OLDHINT-LIVING-AGENT v1";
export const AGENT_RULES = [
  "1. Never act without checking MEMORY first. If you did this before, use what you learned.",
  "2. Every action must be saved as EXPERIENCE: what, why, result, lesson.",
  "3. Never repeat a failure. If lesson says 'this broke site', do NOT do it again.",
  "4. If confidence < 70%, ask CEO / Boss. If confidence >= 70%, act, then learn.",
  "5. Never commit if site is healthy. Healthy = Do nothing.",
  "6. Never spam deployments. Max 1 fix per 55 minutes.",
  "7. OldHint Brain is law: OLDHINT_BRAIN.md + IDEA in Admin. Never change concept without Boss YES.",
];

// EXPERIENCE = One thing agent did + what happened
// Example: { time, task: "fix inputStyle", action: "added const inputStyle once", result: "PASS", lesson: "inputStyle must be defined once" }
export function createExperience(task, action, result, lesson) {
  return { time: new Date().toISOString(), task, action, result, lesson, confidence: result === "PASS" ? 0.95 : 0.4 };
}

// DECISION ENGINE - Decide from past experiences, not from Boss command
// Input: task + pastExperiences. Output: { shouldAct, action, confidence, reason }
export function decideFromExperience(task, pastExperiences) {
  const same = (pastExperiences || []).filter(function(e){ return e.task === task; });
  if (same.length === 0) {
    return { shouldAct: true, action: "TRY_NEW_SAFE_ACTION", confidence: 0.5, reason: "No past experience. Try smallest safe action, then learn." };
  }
  const last = same[same.length - 1];
  const fails = same.filter(function(e){ return e.result === "FAIL"; }).length;
  if (fails >= 2 && last.result === "FAIL") {
    return { shouldAct: false, action: "STOP_AND_ASK_BOSS", confidence: 0.9, reason: "Failed " + fails + " times before. Lesson: " + last.lesson + ". Do NOT repeat." };
  }
  if (last.result === "PASS") {
    return { shouldAct: true, action: last.action, confidence: 0.95, reason: "Worked last time. Repeat proven action: " + last.lesson };
  }
  return { shouldAct: true, action: last.action, confidence: 0.6, reason: "Last try was mixed. Retry with small change." };
}

// LEARN - After action, update memory with new lesson
export function learnFromResult(pastExperiences, experience) {
  const next = [...(pastExperiences || []), experience];
  return next.slice(-200); // Keep last 200 experiences. Old ones fade, like human memory.
}

// SELF-AWARENESS SCORE - Honest measure, not magic
// Score = How much agent knows about its own past + How few repeats of same mistake
export function selfAwarenessScore(pastExperiences) {
  if (!pastExperiences || pastExperiences.length === 0) return 0;
  const tasks = {};
  let repeats = 0;
  pastExperiences.forEach(function(e){
    if (tasks[e.task] && e.result === "FAIL") repeats++;
    tasks[e.task] = true;
  });
  const uniqueTasks = Object.keys(tasks).length;
  const score = Math.max(0, Math.min(100, Math.round((uniqueTasks * 2) - (repeats * 10) + (pastExperiences.length * 0.5))));
  return score;
}
