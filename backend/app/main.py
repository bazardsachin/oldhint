import json
import os
import shutil
import tempfile
import uuid
from pathlib import Path

import ezdxf
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel, Field

from app.admin_agent import router as admin_agent_router
from app.bim_parser import extract_bim_summary
from app.cad_generator import (
    CAD_DISCLAIMER,
    export_dxf,
    export_ifc_json,
    export_svg,
    parse_cad_command,
)
from app.cad_parser import extract_cad_summary
from app.cad_writer import annotate_dxf_with_redlines
from app.rule_engine import run_compliance_audit

app = FastAPI(title="oldhint.com CAD & BIM Compliance API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

RULES_DIR = (Path(__file__).resolve().parent.parent / "rules").resolve()
WORK_DIR = Path(os.environ.get("CAD_WORK_DIR", str(Path(tempfile.gettempdir()) / "cad_audits"))).resolve()
WORK_DIR.mkdir(parents=True, exist_ok=True)


def _load_ruleset(ruleset_name: str | None) -> tuple[dict, str, bool]:
    requested = Path((ruleset_name or "residential_base.json").strip()).name
    if not requested.endswith(".json"):
        requested = f"{requested}.json"
    target = (RULES_DIR / requested).resolve()
    fallback = False
    if not target.is_relative_to(RULES_DIR) or not target.exists():
        target = (RULES_DIR / "residential_base.json").resolve()
        fallback = True
    with target.open("r", encoding="utf-8") as f:
        return json.load(f), target.name, fallback


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/v1/rulesets")
def list_rulesets():
    rulesets = []
    if RULES_DIR.exists():
        for rf in sorted(RULES_DIR.glob("*.json")):
            try:
                data = json.loads(rf.read_text(encoding="utf-8"))
            except Exception:
                data = {}
            rulesets.append({
                "file": rf.name,
                "name": data.get("name") or rf.stem.replace("_", " ").title(),
                "min_setback_meters": data.get("min_setback_meters", 1.5),
                "required_layers": data.get("required_layers") or [],
                "redline_layer": data.get("redline_layer") or "REDLINE_FLAGS",
            })
    return {"rulesets": rulesets}


@app.post("/api/v1/audit-dxf")
async def audit_drawing(
    file: UploadFile = File(...),
    ruleset_name: str = Form(default="residential_base.json"),
):
    safe_filename = Path((file.filename or "upload.dxf").replace("\\", "/")).name
    if not safe_filename.lower().endswith(".dxf"):
        raise HTTPException(status_code=400, detail="Only .dxf files are supported on /api/v1/audit-dxf.")

    job_id = str(uuid.uuid4())
    in_path = (WORK_DIR / f"{job_id}_{safe_filename}").resolve()
    out_path = (WORK_DIR / f"{job_id}_redlined.dxf").resolve()
    if not in_path.is_relative_to(WORK_DIR) or not out_path.is_relative_to(WORK_DIR):
        raise HTTPException(status_code=400, detail="Invalid upload filename.")

    with in_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    ruleset, actual_ruleset_name, ruleset_fallback = _load_ruleset(ruleset_name)

    try:
        summary = extract_cad_summary(str(in_path))
    except (ezdxf.DXFError, OSError, ValueError) as exc:
        in_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=f"Invalid or unreadable DXF file: {exc}")

    report = run_compliance_audit(summary, ruleset).model_dump()
    redline_layer = str(ruleset.get("redline_layer") or "REDLINE_FLAGS")
    annotate_dxf_with_redlines(str(in_path), str(out_path), report, redline_layer=redline_layer)

    return {
        "job_id": job_id,
        "source_type": "dxf",
        "ruleset_requested": ruleset_name,
        "ruleset_used": actual_ruleset_name,
        "ruleset_fallback": ruleset_fallback,
        "redline_layer": redline_layer,
        "audit_report": report,
        "redlined_dxf_path": str(out_path),
    }


@app.post("/api/v1/audit-bim")
async def audit_bim(
    file: UploadFile = File(...),
    ruleset_name: str = Form(default="residential_base.json"),
):
    safe_filename = Path((file.filename or "upload.ifc").replace("\\", "/")).name
    suffix = Path(safe_filename).suffix.lower()
    if suffix == ".rvt":
        raise HTTPException(
            status_code=400,
            detail=(
                "Native binary Revit (.rvt) files require Autodesk Revit/APS. "
                "Export to .ifc (File -> Export -> IFC) or a Revit JSON export and upload that file."
            ),
        )
    if suffix not in (".ifc", ".json"):
        raise HTTPException(status_code=400, detail="Only .ifc and .json BIM exports are supported on /api/v1/audit-bim.")

    job_id = str(uuid.uuid4())
    in_path = (WORK_DIR / f"{job_id}_{safe_filename}").resolve()
    if not in_path.is_relative_to(WORK_DIR):
        raise HTTPException(status_code=400, detail="Invalid upload filename.")

    with in_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    ruleset, actual_ruleset_name, ruleset_fallback = _load_ruleset(ruleset_name)

    try:
        summary = extract_bim_summary(str(in_path))
    except (ValueError, json.JSONDecodeError, OSError) as exc:
        in_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=f"Invalid BIM export: {exc}")

    report = run_compliance_audit(summary, ruleset).model_dump()
    return {
        "job_id": job_id,
        "source_type": summary.get("source_type", "bim"),
        "ruleset_requested": ruleset_name,
        "ruleset_used": actual_ruleset_name,
        "ruleset_fallback": ruleset_fallback,
        "bim_metadata": {
            "length_unit": summary.get("length_unit"),
            "spatial_hierarchy": summary.get("spatial_hierarchy"),
            "entity_counts": summary.get("entity_counts"),
        },
        "audit_report": report,
        "redlined_dxf_path": None,
    }


app.include_router(admin_agent_router)


@app.get("/api/v1/redlined/{job_id}")
def download_redlined_dxf(job_id: str):
    try:
        validated_id = str(uuid.UUID(job_id))
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid job_id format.")

    target = (WORK_DIR / f"{validated_id}_redlined.dxf").resolve()
    if not target.is_relative_to(WORK_DIR) or not target.exists():
        raise HTTPException(status_code=404, detail="Redlined DXF not found")
    return FileResponse(path=str(target), media_type="application/dxf", filename=target.name)


class GenerateCadRequest(BaseModel):
    prompt: str = Field(..., min_length=2, description="Plain-English architectural or logo/vector command")
    mode: str = Field(default="floorplan", pattern="^(floorplan|logo)$")
    ruleset_name: str = Field(default="residential_base.json")
    units: str = Field(default="imperial", pattern="^(metric|imperial)$")


@app.post("/api/v1/generate-cad")
def generate_cad(req: GenerateCadRequest):
    job_id = str(uuid.uuid4())
    ruleset, actual_ruleset_name, ruleset_fallback = _load_ruleset(req.ruleset_name)
    spec = parse_cad_command(
        prompt=req.prompt,
        mode=req.mode,
        ruleset_name=actual_ruleset_name,
        units=req.units,
    )

    dxf_path = (WORK_DIR / f"{job_id}_generated.dxf").resolve()
    svg_path = (WORK_DIR / f"{job_id}_generated.svg").resolve()
    ifc_path = (WORK_DIR / f"{job_id}_generated.ifc.json").resolve()

    export_dxf(spec, str(dxf_path))
    svg_preview = export_svg(spec, str(svg_path))
    export_ifc_json(spec, str(ifc_path))

    audit_report = None
    if req.mode == "floorplan":
        summary = extract_cad_summary(str(dxf_path))
        audit_report = run_compliance_audit(summary, ruleset).model_dump()

    return {
        "job_id": job_id,
        "mode": req.mode,
        "units": req.units,
        "ruleset_requested": req.ruleset_name,
        "ruleset_used": actual_ruleset_name,
        "ruleset_fallback": ruleset_fallback,
        "disclaimer": CAD_DISCLAIMER,
        "spec_json": spec,
        "svg_preview": svg_preview,
        "download_urls": {
            "dxf": f"/api/v1/generated/{job_id}/dxf",
            "svg": f"/api/v1/generated/{job_id}/svg",
            "ifc_json": f"/api/v1/generated/{job_id}/ifc-json",
        },
        "audit_report": audit_report,
    }


def _resolve_generated_file(job_id: str, suffix: str) -> Path:
    try:
        validated_id = str(uuid.UUID(job_id))
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid job_id format.")
    target = (WORK_DIR / f"{validated_id}_generated{suffix}").resolve()
    if not target.is_relative_to(WORK_DIR) or not target.exists():
        raise HTTPException(status_code=404, detail="Generated CAD deliverable not found")
    return target


@app.get("/api/v1/generated/{job_id}/dxf")
def download_generated_dxf(job_id: str):
    target = _resolve_generated_file(job_id, ".dxf")
    return FileResponse(path=str(target), media_type="application/dxf", filename=target.name)


@app.get("/api/v1/generated/{job_id}/svg")
def download_generated_svg(job_id: str):
    target = _resolve_generated_file(job_id, ".svg")
    return Response(content=target.read_text(encoding="utf-8"), media_type="image/svg+xml")


@app.get("/api/v1/generated/{job_id}/ifc-json")
def download_generated_ifc_json(job_id: str):
    target = _resolve_generated_file(job_id, ".ifc.json")
    return FileResponse(path=str(target), media_type="application/json", filename=target.name)
