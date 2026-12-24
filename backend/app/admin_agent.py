from datetime import datetime, timezone
import json
from pathlib import Path
import re
import shutil
from typing import Literal, Optional
import urllib.request
from uuid import uuid4

from fastapi import APIRouter, BackgroundTasks, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/v1/admin", tags=["admin-agent"])

BASE_DIR = Path(__file__).resolve().parent.parent
RULES_DIR = BASE_DIR / "rules"
OLLAMA_CHAT_URL = "http://localhost:11434/api/chat"
OLLAMA_MODEL = "qwen2.5-coder:7b"

import base64
import os
import urllib.error


def _commit_to_github(repo_path: str, commit_msg: str, content_str: str) -> dict:
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    repo = os.environ.get("GITHUB_REPO", "bazardsachin/oldhint").strip()
    branch = os.environ.get("GITHUB_BRANCH", "main").strip()
    if not token:
        raise RuntimeError("GITHUB_TOKEN is not set in this terminal.")

    clean_path = repo_path.lstrip("/").replace("\\", "/")
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "oldhint-admin-agent",
    }

    sha = None
    get_url = f"https://api.github.com/repos/{repo}/contents/{clean_path}?ref={branch}"
    try:
        req = urllib.request.Request(get_url, headers=headers, method="GET")
        with urllib.request.urlopen(req, timeout=20) as resp:
            cur = json.loads(resp.read().decode("utf-8"))
            sha = cur.get("sha")
    except urllib.error.HTTPError as e:
        if e.code != 404:
            raise

    normalized_str = content_str.replace("\\r\\n", "\n").replace("\\n", "\n").replace("\\t", "\t")
    body = {
        "message": commit_msg,
        "content": base64.b64encode(normalized_str.encode("utf-8")).decode("ascii"),
        "branch": branch,
    }
    if sha:
        body["sha"] = sha

    put_url = f"https://api.github.com/repos/{repo}/contents/{clean_path}"
    put_req = urllib.request.Request(
        put_url,
        data=json.dumps(body).encode("utf-8"),
        headers={**headers, "Content-Type": "application/json"},
        method="PUT",
    )
    with urllib.request.urlopen(put_req, timeout=25) as resp:
        res = json.loads(resp.read().decode("utf-8"))

    return {
        "repo": repo,
        "branch": branch,
        "path": clean_path,
        "commit_sha": (res.get("commit") or {}).get("sha"),
        "commit_url": (res.get("commit") or {}).get("html_url"),
        "file_url": (res.get("content") or {}).get("html_url"),
    }

JOBS: dict[str, dict] = {}


class CommandRequest(BaseModel):
    command: str = Field(..., min_length=2)
    target: Literal["cad-checker", "website-ui", "general-agent"] = "general-agent"
    ruleset_name: Optional[str] = "residential_base.json"


class JobResponse(BaseModel):
    job_id: str
    target: str
    command: str
    status: str
    created_at: str
    updated_at: str
    output: Optional[dict] = None
    error: Optional[str] = None


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _load_ruleset_dict(rule_file: Path) -> dict:
    if not rule_file.exists():
        return {
            "required_layers": ["LOT_BOUNDARY", "BUILDING_FOOTPRINT", "WALLS", "DIMENSIONS"],
            "min_setback_meters": 1.5,
            "notes": "Flag missing standard layers, tight setbacks, or missing annotations on residential floor plans.",
        }
    raw = json.loads(rule_file.read_text(encoding="utf-8"))
    if isinstance(raw, dict):
        return raw
    return {"items": raw}


def _save_ruleset_dict(rule_file: Path, data: dict) -> None:
    RULES_DIR.mkdir(parents=True, exist_ok=True)
    if rule_file.exists():
        shutil.copy2(rule_file, rule_file.with_suffix(".json.bak"))
    rule_file.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def _generate_sample_dxf_file(out_file: Path) -> dict:
    import ezdxf

    doc = ezdxf.new()
    layer_names = ["LOT_BOUNDARY", "BUILDING_FOOTPRINT", "WALLS", "DIMENSIONS", "DOORS", "WINDOWS"]
    for name in layer_names:
        if name not in doc.layers:
            doc.layers.add(name)

    msp = doc.modelspace()
    msp.add_lwpolyline([(0, 0), (20, 0), (20, 30), (0, 30)], close=True, dxfattribs={"layer": "LOT_BOUNDARY"})
    msp.add_lwpolyline([(2, 2), (12, 2), (12, 12), (2, 12)], close=True, dxfattribs={"layer": "BUILDING_FOOTPRINT"})
    msp.add_line((2, 2), (12, 2), dxfattribs={"layer": "WALLS"})
    msp.add_line((5, 5), (9, 5), dxfattribs={"layer": "DIMENSIONS"})
    msp.add_line((6, 2), (8, 2), dxfattribs={"layer": "DOORS"})
    msp.add_line((3, 2), (4.5, 2), dxfattribs={"layer": "WINDOWS"})

    doc.saveas(str(out_file))
    return {
        "file_path": str(out_file),
        "layers_included": layer_names,
        "lot_dimensions_m": [20.0, 30.0],
        "footprint_setback_m": 2.0,
    }


def _safe_ruleset_file(ruleset_name: Optional[str]) -> Path:
    raw = Path((ruleset_name or "residential_base.json").replace("\\", "/")).name
    if not raw.endswith(".json"):
        raw = f"{raw}.json"
    resolved_rules = RULES_DIR.resolve()
    target = (resolved_rules / raw).resolve()
    if not target.is_relative_to(resolved_rules):
        raise ValueError(f"Invalid ruleset name: {ruleset_name}")
    return target


def _try_local_ollama(system_prompt: str, user_prompt: str) -> Optional[str]:
    if os.environ.get("ENABLE_OLLAMA", "").strip().lower() not in ("1", "true", "yes"):
        return None
    ollama_url = os.environ.get("OLLAMA_CHAT_URL", OLLAMA_CHAT_URL).strip()
    ollama_model = os.environ.get("OLLAMA_CODER_MODEL", OLLAMA_MODEL).strip()
    payload = {
        "model": ollama_model,
        "stream": False,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }
    try:
        req = urllib.request.Request(
            ollama_url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=25) as resp:
            body = json.loads(resp.read().decode("utf-8"))
        content = body.get("message", {}).get("content", "").strip()
        return content or None
    except Exception:
        return None


def _execute_command_job(job_id: str, req: CommandRequest) -> None:
    job = JOBS[job_id]
    job["status"] = "running"
    job["updated_at"] = _now_iso()

    try:
        cmd = req.command.strip()
        cmd_lower = cmd.lower()
        rule_file = _safe_ruleset_file(req.ruleset_name)

        if cmd_lower == "github status":
            job["output"] = {
                "agent": "github-release-agent",
                "action": "github_status",
                "repo": os.environ.get("GITHUB_REPO", "bazardsachin/oldhint"),
                "branch": os.environ.get("GITHUB_BRANCH", "main"),
                "token_configured": bool(os.environ.get("GITHUB_TOKEN", "").strip()),
            }

        elif cmd_lower.startswith("github commit "):
            raw = cmd[len("github commit ") :].strip()
            parts = [x.strip() for x in raw.split("::", 2)]
            if len(parts) != 3 or not all(parts):
                raise ValueError("Format: github commit <path> :: <message> :: <content>")
            gh_out = _commit_to_github(parts[0], parts[1], parts[2])
            job["output"] = {
                "agent": "github-release-agent",
                "action": "github_commit_created",
                **gh_out,
            }

        elif "generate" in cmd_lower and "dxf" in cmd_lower:
            sample_path = BASE_DIR / "agent_sample_plan.dxf"
            dxf_info = _generate_sample_dxf_file(sample_path)
            job["output"] = {
                "agent": "cad-compliance-agent",
                "action": "sample_dxf_generated",
                **dxf_info,
            }

        elif req.target == "cad-checker":
            data = _load_ruleset_dict(rule_file)
            layers = data.get("required_layers")
            if not isinstance(layers, list):
                layers = []
                data["required_layers"] = layers

            add_layer_match = re.search(r"add\s+(?:required\s+)?layer\s+([A-Za-z0-9_-]+)", cmd, re.IGNORECASE)
            remove_layer_match = re.search(r"(?:remove|delete)\s+(?:required\s+)?layer\s+([A-Za-z0-9_-]+)", cmd, re.IGNORECASE)
            setback_match = re.search(
                r"(?:set\s+)?(?:min(?:imum)?\s+)?setback(?:\s+meters)?\s*(?:to|is|=)?\s*(\d+(?:\.\d+)?)",
                cmd,
                re.IGNORECASE,
            )

            if add_layer_match:
                layer_name = add_layer_match.group(1).upper()
                added = False
                if layer_name not in layers:
                    layers.append(layer_name)
                    added = True
                _save_ruleset_dict(rule_file, data)
                job["output"] = {
                    "agent": "cad-compliance-agent",
                    "action": "required_layer_added",
                    "ruleset_file": rule_file.name,
                    "layer": layer_name,
                    "added_new": added,
                    "required_layers": layers,
                    "backup_created": str(rule_file.with_suffix(".json.bak")),
                }
            elif remove_layer_match:
                layer_name = remove_layer_match.group(1).upper()
                removed = False
                if layer_name in layers:
                    layers.remove(layer_name)
                    removed = True
                _save_ruleset_dict(rule_file, data)
                job["output"] = {
                    "agent": "cad-compliance-agent",
                    "action": "required_layer_removed",
                    "ruleset_file": rule_file.name,
                    "layer": layer_name,
                    "removed": removed,
                    "required_layers": layers,
                    "backup_created": str(rule_file.with_suffix(".json.bak")),
                }
            elif setback_match:
                new_setback = float(setback_match.group(1))
                data["min_setback_meters"] = new_setback
                _save_ruleset_dict(rule_file, data)
                job["output"] = {
                    "agent": "cad-compliance-agent",
                    "action": "min_setback_updated",
                    "ruleset_file": rule_file.name,
                    "min_setback_meters": new_setback,
                    "backup_created": str(rule_file.with_suffix(".json.bak")),
                }
            else:
                ollama_reply = _try_local_ollama(
                    "You are a concise CAD compliance assistant for oldhint.com. "
                    "Reply in under 100 words with actionable CAD audit guidance.",
                    f"Ruleset {rule_file.name}: {json.dumps(data)}. Command: {cmd}",
                )
                job["output"] = {
                    "agent": "cad-compliance-agent",
                    "action": "ruleset_inspected",
                    "ruleset_file": rule_file.name,
                    "ruleset_keys": len(data),
                    "required_layers": layers,
                    "min_setback_meters": data.get("min_setback_meters"),
                    "local_llm_used": bool(ollama_reply),
                    "response": ollama_reply
                    or (
                        f"Loaded {rule_file.name} with layers {layers} and "
                        f"min_setback_meters={data.get('min_setback_meters')}. "
                        "Try 'add layer DOORS', 'remove layer WINDOWS', 'set setback 2.0', or 'generate sample dxf'."
                    ),
                }

        elif req.target == "website-ui":
            ollama_reply = _try_local_ollama(
                "You are a Next.js / Tailwind UI assistant for oldhint.com. "
                "Give a clear, concise UI build plan.",
                f"Target page: /cad-checker or /admin. Command: {cmd}",
            )
            job["output"] = {
                "agent": "oldhint-ui-agent",
                "action": "ui_build_plan",
                "target_route": "/cad-checker",
                "requested_change": cmd,
                "local_llm_used": bool(ollama_reply),
                "plan": ollama_reply
                or "Add DXF file upload to /api/v1/audit-dxf, show violations list, and provide redlined DXF download.",
            }

        else:
            ollama_reply = _try_local_ollama(
                "You are a practical task orchestrator for oldhint.com. "
                "Break the command into 3 crisp steps.",
                cmd,
            )
            job["output"] = {
                "agent": "oldhint-orchestrator",
                "action": "task_execution",
                "command": cmd,
                "local_llm_used": bool(ollama_reply),
                "plan": ollama_reply
                or f"1. Parse '{cmd}'  2. Apply changes to target module  3. Verify endpoint/UI.",
            }

        job["status"] = "completed"
    except Exception as exc:
        job["status"] = "failed"
        job["error"] = str(exc)
    finally:
        job["updated_at"] = _now_iso()


@router.post("/command", response_model=JobResponse)
def submit_command(req: CommandRequest, background_tasks: BackgroundTasks) -> JobResponse:
    job_id = str(uuid4())
    now = _now_iso()
    record = {
        "job_id": job_id,
        "target": req.target,
        "command": req.command,
        "status": "queued",
        "created_at": now,
        "updated_at": now,
        "output": None,
        "error": None,
    }
    JOBS[job_id] = record
    background_tasks.add_task(_execute_command_job, job_id, req)
    return JobResponse(**record)


@router.get("/jobs", response_model=list[JobResponse])
def list_jobs() -> list[JobResponse]:
    return [JobResponse(**item) for item in reversed(list(JOBS.values()))]


@router.get("/jobs/{job_id}", response_model=JobResponse)
def get_job(job_id: str) -> JobResponse:
    job = JOBS.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return JobResponse(**job)