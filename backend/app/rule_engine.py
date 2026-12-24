import json
import os
from typing import Any, Dict, List, Optional
import urllib.request

from pydantic import BaseModel
from shapely.geometry import Polygon


LOT_LAYER_CANDIDATES = ("LOT_BOUNDARY", "PROPERTY_BOUNDARY", "PARCEL_BOUNDARY", "SITE_BOUNDARY")
BUILDING_LAYER_CANDIDATES = ("BUILDING_FOOTPRINT", "STRUCTURE_FOOTPRINT", "HOUSE_FOOTPRINT", "BUILDING")


class Violation(BaseModel):
    rule_id: str
    severity: str
    description: str
    recommended_fix: str
    entity_handle: Optional[str] = None
    location_xy: Optional[List[float]] = None


class AuditReport(BaseModel):
    passed: bool
    summary: str
    violations: List[Violation]


def _ollama_summary(prompt: str) -> str:
    if os.environ.get("ENABLE_OLLAMA", "").strip().lower() not in ("1", "true", "yes"):
        return ""
    ollama_url = os.environ.get("OLLAMA_URL", "http://localhost:11434/api/generate").strip()
    ollama_model = os.environ.get("OLLAMA_MODEL", "llama3.2").strip()
    try:
        req = urllib.request.Request(
            ollama_url,
            data=json.dumps({
                "model": ollama_model,
                "prompt": prompt,
                "stream": False,
            }).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=2) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return (data.get("response") or "").strip()
    except Exception:
        return ""


def _extract_layers(summary: Any) -> set[str]:
    if isinstance(summary, dict):
        raw = summary.get("layers") or summary.get("present_layers") or summary.get("layer_names") or []
    else:
        raw = getattr(summary, "layers", None) or getattr(summary, "present_layers", None) or []
    return {str(x).strip() for x in raw if str(x).strip()}


def _as_polygon(obj: Any) -> Optional[Polygon]:
    if obj is None:
        return None
    if isinstance(obj, Polygon):
        return obj if not obj.is_empty else None
    if isinstance(obj, (list, tuple)) and len(obj) >= 3:
        try:
            poly = Polygon([(float(p[0]), float(p[1])) for p in obj])
            if not poly.is_valid:
                poly = poly.buffer(0)
            return poly if (not poly.is_empty and poly.area > 0) else None
        except Exception:
            return None
    return None


def _derive_polygons_from_layers(summary: Dict[str, Any]) -> tuple[Optional[Polygon], str, list[dict]]:
    polys_by_layer = summary.get("polygons_by_layer") or {}
    if not isinstance(polys_by_layer, dict):
        return None, "LOT_BOUNDARY", []

    lookup = {str(k).upper(): k for k in polys_by_layer}

    lot_poly = None
    lot_layer = "LOT_BOUNDARY"
    for cand in LOT_LAYER_CANDIDATES:
        key = lookup.get(cand)
        if key:
            candidates = [p for p in (_as_polygon(pts) for pts in polys_by_layer[key]) if p is not None]
            if candidates:
                lot_poly = max(candidates, key=lambda p: p.area)
                lot_layer = key
                break

    bldg_records: list[dict] = []
    for cand in BUILDING_LAYER_CANDIDATES:
        key = lookup.get(cand)
        if key:
            for pts in polys_by_layer[key]:
                p = _as_polygon(pts)
                if p is not None:
                    bldg_records.append({"polygon": p, "layer": key, "handle": None})
    return lot_poly, lot_layer, bldg_records


def _measure_clearance_meters(lot_poly: Polygon, bldg_poly: Polygon) -> float:
    if not lot_poly.contains(bldg_poly):
        if lot_poly.crosses(bldg_poly) or lot_poly.intersects(bldg_poly):
            return 0.0
        return -float(lot_poly.distance(bldg_poly))
    return float(bldg_poly.distance(lot_poly.boundary))


def run_compliance_audit(summary: Dict[str, Any], ruleset: Dict[str, Any]) -> AuditReport:
    violations: List[Violation] = []
    safe_summary: Dict[str, Any] = summary if isinstance(summary, dict) else {}
    safe_ruleset: Dict[str, Any] = ruleset if isinstance(ruleset, dict) else {}

    raw_setback = safe_ruleset.get("min_setback_meters")
    if raw_setback is None:
        raw_setback = safe_ruleset.get("min_setback")
    min_setback = float(raw_setback if raw_setback is not None else 1.5)

    lot_poly = _as_polygon(safe_summary.get("lot_polygon"))
    lot_layer = str(safe_summary.get("lot_layer") or "LOT_BOUNDARY")

    bldg_records: list[dict] = []
    raw_bldg_list = safe_summary.get("building_polygons")
    if isinstance(raw_bldg_list, list) and raw_bldg_list:
        for rec in raw_bldg_list:
            if isinstance(rec, dict):
                p = _as_polygon(rec.get("polygon"))
                if p is not None:
                    bldg_records.append({
                        "polygon": p,
                        "layer": rec.get("layer") or "BUILDING_FOOTPRINT",
                        "handle": rec.get("handle"),
                    })
    else:
        single_bldg = _as_polygon(safe_summary.get("building_polygon"))
        if single_bldg is not None:
            bldg_records.append({
                "polygon": single_bldg,
                "layer": safe_summary.get("building_layer") or "BUILDING_FOOTPRINT",
                "handle": safe_summary.get("building_handle"),
            })

    if lot_poly is None or not bldg_records:
        d_lot, d_lot_layer, d_bldgs = _derive_polygons_from_layers(safe_summary)
        if lot_poly is None and d_lot is not None:
            lot_poly = d_lot
            lot_layer = d_lot_layer
        if not bldg_records and d_bldgs:
            bldg_records = d_bldgs

    if lot_poly is not None and bldg_records:
        inset_lot = lot_poly.buffer(-min_setback)
        for rec in bldg_records:
            bldg_poly = rec["polygon"]
            try:
                cx = float(bldg_poly.centroid.x)
                cy = float(bldg_poly.centroid.y)
                inside_lot = lot_poly.contains(bldg_poly)
                clearance = _measure_clearance_meters(lot_poly, bldg_poly)
                if not inside_lot or inset_lot.is_empty or not inset_lot.contains(bldg_poly):
                    if not inside_lot and clearance < 0:
                        desc = (
                            f"Building footprint ({rec['layer']}) lies outside {lot_layer} "
                            f"(minimum required setback: {min_setback}m)."
                        )
                    elif not inside_lot:
                        desc = (
                            f"Building footprint ({rec['layer']}) crosses or extends past {lot_layer} "
                            f"(minimum required setback: {min_setback}m)."
                        )
                    else:
                        desc = (
                            f"Building footprint ({rec['layer']}) is {clearance:.2f}m from {lot_layer} "
                            f"(minimum required setback: {min_setback}m)."
                        )
                    violations.append(
                        Violation(
                            rule_id="SETBACK_VIOLATION",
                            severity="error",
                            description=desc,
                            recommended_fix=f"Move or resize {rec['layer']} at least {min_setback}m inside {lot_layer}.",
                            entity_handle=rec.get("handle"),
                            location_xy=[round(cx, 2), round(cy, 2)],
                        )
                    )
            except Exception:
                continue

    present_layers = _extract_layers(safe_summary)
    present_upper = {layer.upper() for layer in present_layers}
    required_layers = safe_ruleset.get("required_layers") or []
    for req_layer in required_layers:
        layer_name = str(req_layer).strip()
        if layer_name and layer_name.upper() not in present_upper:
            violations.append(
                Violation(
                    rule_id="MISSING_REQUIRED_LAYER",
                    severity="error",
                    description=f"Missing required layer '{layer_name}' for ruleset.",
                    recommended_fix=f"Add and populate layer '{layer_name}' in the drawing before submission.",
                    entity_handle=None,
                    location_xy=None,
                )
            )

    passed = len(violations) == 0
    default_summary = (
        "CAD compliance audit passed with 0 violations."
        if passed
        else f"CAD compliance audit found {len(violations)} violation(s) against ruleset."
    )
    ai_note = _ollama_summary(
        f"Passed={passed}, Violations={[v.rule_id for v in violations]}, Notes={safe_ruleset.get('notes', '')}"
    )
    final_summary = f"{default_summary} {ai_note}".strip() if ai_note else default_summary
    return AuditReport(passed=passed, summary=final_summary, violations=violations)
