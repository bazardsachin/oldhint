import json
import math
import os
import re
import urllib.request
from datetime import date
from pathlib import Path
from typing import Any, Dict, List, Optional

import ezdxf

from app.cad_knowledge import AUTOCAD_REVIT_KNOWLEDGE_BASE

CAD_DISCLAIMER = (
    "SCHEMATIC DRAFTING AID - REQUIRES LICENSED PE/ARCHITECT REVIEW BEFORE PERMIT SUBMISSION."
)

# AIA-standard + compliance-compatible DXF layers
LAYER_STYLES: Dict[str, Dict[str, Any]] = {
    "LOT_BOUNDARY": {"color": 3, "linetype": "DASHED"},
    "PROPERTY_BOUNDARY": {"color": 3, "linetype": "DASHED"},
    "BUILDING_FOOTPRINT": {"color": 4, "linetype": "CONTINUOUS"},
    "WALLS": {"color": 7, "linetype": "CONTINUOUS"},
    "DOORS": {"color": 2, "linetype": "CONTINUOUS"},
    "DIMENSIONS": {"color": 1, "linetype": "CONTINUOUS"},
    "A-WALL": {"color": 7, "linetype": "CONTINUOUS"},
    "A-DOOR": {"color": 2, "linetype": "CONTINUOUS"},
    "A-GLAZ": {"color": 4, "linetype": "CONTINUOUS"},
    "A-FIXT": {"color": 6, "linetype": "CONTINUOUS"},
    "A-DIMS": {"color": 1, "linetype": "CONTINUOUS"},
    "A-ANNO": {"color": 7, "linetype": "CONTINUOUS"},
    "S-GRID": {"color": 8, "linetype": "CENTER"},
    "S-FNDN": {"color": 5, "linetype": "DASHED"},
    "S-BEAM": {"color": 6, "linetype": "CONTINUOUS"},
    "M-DUCT-SUP": {"color": 5, "linetype": "CONTINUOUS"},
    "M-DUCT-RET": {"color": 1, "linetype": "DASHED"},
    "M-EQPM": {"color": 4, "linetype": "CONTINUOUS"},
    "P-PIPE-CW": {"color": 5, "linetype": "CONTINUOUS"},
    "P-PIPE-HW": {"color": 1, "linetype": "DASHED"},
    "P-PIPE-SAN": {"color": 3, "linetype": "DASHDOT"},
    "E-LITE": {"color": 2, "linetype": "CONTINUOUS"},
    "E-POWR": {"color": 30, "linetype": "CONTINUOUS"},
    "E-SWCH": {"color": 2, "linetype": "DASHED"},
    "WELL_SETBACK": {"color": 4, "linetype": "DASHED"},
    "SEPTIC_FIELD": {"color": 30, "linetype": "DASHED"},
    "ACCESS_ROAD": {"color": 8, "linetype": "CONTINUOUS"},
    "G-LEGD": {"color": 7, "linetype": "CONTINUOUS"},
    "G-TTLB": {"color": 7, "linetype": "CONTINUOUS"},
    "LOGO_FRAME": {"color": 4, "linetype": "CONTINUOUS"},
    "LOGO_OUTLINE": {"color": 7, "linetype": "CONTINUOUS"},
    "LOGO_ACCENT": {"color": 2, "linetype": "CONTINUOUS"},
    "LOGO_TEXT": {"color": 1, "linetype": "CONTINUOUS"},
}


def _gemini_enhance_spec(prompt: str, base_spec: Dict[str, Any]) -> Dict[str, Any]:
    """Use Gemini AI (if GEMINI_API_KEY is set) with the AutoCAD/Revit Knowledge Base."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return base_spec
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}"
        payload = {
            "contents": [{
                "parts": [{
                    "text": (
                        f"{AUTOCAD_REVIT_KNOWLEDGE_BASE}\n\n"
                        f"User CAD/BIM Request: {prompt}\n"
                        "Provide a concise 2-sentence professional drafter note covering structural framing, "
                        "MEP/HVAC coordination, and code compliance for this design. Plain text only."
                    )
                }]
            }]
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=4) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            candidates = data.get("candidates") or []
            if candidates:
                parts = candidates[0].get("content", {}).get("parts", [])
                if parts and parts[0].get("text"):
                    base_spec["llm_notes"] = parts[0]["text"].strip()
                    base_spec["ai_engine"] = "gemini-2.0-flash"
    except Exception:
        pass
    return base_spec


def _ollama_enhance_spec(prompt: str, base_spec: Dict[str, Any]) -> Dict[str, Any]:
    base_spec = _gemini_enhance_spec(prompt, base_spec)
    if base_spec.get("llm_notes"):
        return base_spec
    if os.environ.get("ENABLE_OLLAMA", "").strip().lower() not in ("1", "true", "yes"):
        return base_spec
    ollama_url = os.environ.get("OLLAMA_URL", "http://localhost:11434/api/generate").strip()
    ollama_model = os.environ.get("OLLAMA_MODEL", "llama3.2").strip()
    try:
        req = urllib.request.Request(
            ollama_url,
            data=json.dumps({
                "model": ollama_model,
                "prompt": f'Summarize this architectural program in 1 concise sentence: "{prompt}"',
                "stream": False,
            }).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=2) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            note = (data.get("response") or "").strip()
            if note:
                base_spec["llm_notes"] = note
    except Exception:
        pass
    return base_spec


def _fmt_dim(meters: float, units: str) -> str:
    if units == "imperial":
        total_inches = meters * 39.3701
        feet = int(total_inches // 12)
        inches = int(round(total_inches % 12))
        if inches == 12:
            feet += 1
            inches = 0
        return f"{feet}'-{inches}\""
    return f"{meters:.2f}m"


def _extract_count(text: str, keywords: List[str], default: int) -> int:
    for kw in keywords:
        m = re.search(rf"(\d+)\s*(?:-\s*)?{kw}", text)
        if m:
            return max(1, min(10, int(m.group(1))))
    return default


def _parse_floorplan_command(prompt: str, ruleset_name: str, units: str) -> Dict[str, Any]:
    lower = prompt.lower()
    is_rural = "rural" in ruleset_name.lower() or "acreage" in lower or "rural" in lower
    setback = 6.0 if is_rural else 1.5

    bedrooms = _extract_count(lower, ["bedroom", "bedrooms", "bed", "beds", "br"], 3)
    baths = _extract_count(lower, ["bathroom", "bathrooms", "bath", "baths", "ba"], 2)

    has_upper = any(k in lower for k in ["upper", "second", "2nd", "upstairs", "bonus"]) or bedrooms >= 3
    has_basement = any(k in lower for k in ["basement", "lower level", "cellar"])
    has_den = "den" in lower or "office" in lower or "study" in lower
    has_family = "family" in lower
    has_bonus = "bonus" in lower

    b_w, b_h = 14.0, 10.0
    lot_w = b_w + 2 * (setback + 2.0)
    lot_h = b_h + 2 * (setback + 2.0)
    bx0 = setback + 2.0
    by0 = setback + 2.0

    top_h = 5.2
    bot_h = b_h - top_h
    main_rooms: List[Dict[str, Any]] = [
        {"name": "Kitchen", "x": bx0, "y": by0 + bot_h, "w": 4.6, "h": top_h, "type": "kitchen", "level": "Main Floor", "clg": "9'-0\" CLG" if units == "imperial" else "2.74m CLG"},
        {"name": "Dining", "x": bx0 + 4.6, "y": by0 + bot_h, "w": 4.2, "h": top_h, "type": "living", "level": "Main Floor", "clg": "9'-0\" CLG" if units == "imperial" else "2.74m CLG"},
        {"name": "Living Room", "x": bx0 + 8.8, "y": by0 + bot_h, "w": b_w - 8.8, "h": top_h, "type": "living", "level": "Main Floor", "clg": "9'-0\" CLG" if units == "imperial" else "2.74m CLG"},
    ]
    cur_x = bx0
    if has_den:
        main_rooms.append({"name": "Den", "x": cur_x, "y": by0, "w": 4.0, "h": bot_h, "type": "office", "level": "Main Floor", "clg": "9'-0\" CLG" if units == "imperial" else "2.74m CLG"})
        cur_x += 4.0
    if has_family:
        fam_w = 5.5 if has_den else 7.5
        main_rooms.append({"name": "Family Room", "x": cur_x, "y": by0, "w": fam_w, "h": bot_h, "type": "living", "level": "Main Floor", "clg": "9'-0\" CLG" if units == "imperial" else "2.74m CLG"})
        cur_x += fam_w
    rem_w = (bx0 + b_w) - cur_x
    if rem_w >= 2.0:
        main_rooms.append({"name": "Foyer / Mech", "x": cur_x, "y": by0, "w": rem_w, "h": bot_h, "type": "utility", "level": "Main Floor", "clg": "9'-0\" CLG" if units == "imperial" else "2.74m CLG"})

    levels: List[Dict[str, Any]] = [
        {"name": "Main Floor", "elevation_m": 0.0, "offset_x": 0.0, "offset_y": 0.0, "rooms": main_rooms}
    ]

    if has_upper:
        ux0 = bx0 + lot_w + 4.0
        uy0 = by0
        upper_rooms: List[Dict[str, Any]] = []
        bed_w = b_w / max(2, bedrooms)
        for i in range(bedrooms):
            bname = "Master Bedroom" if i == 0 else f"Bedroom {i + 1}"
            upper_rooms.append({
                "name": bname, "x": ux0 + i * bed_w, "y": uy0 + 4.8, "w": bed_w, "h": b_h - 4.8,
                "type": "bedroom", "level": "Upper Level", "clg": "8'-0\" CLG" if units == "imperial" else "2.44m CLG",
            })
        bath_w = 3.2
        for j in range(baths):
            bth_name = "Master Bath" if j == 0 else f"Bath {j + 1}"
            upper_rooms.append({
                "name": bth_name, "x": ux0 + j * bath_w, "y": uy0, "w": bath_w, "h": 4.8,
                "type": "bath", "level": "Upper Level", "clg": "8'-0\" CLG" if units == "imperial" else "2.44m CLG",
            })
        used_w = baths * bath_w
        if has_bonus and (b_w - used_w) >= 3.0:
            upper_rooms.append({
                "name": "Bonus Room", "x": ux0 + used_w, "y": uy0, "w": b_w - used_w, "h": 4.8,
                "type": "living", "level": "Upper Level", "clg": "8'-0\" CLG" if units == "imperial" else "2.44m CLG",
            })
        elif (b_w - used_w) >= 2.0:
            upper_rooms.append({
                "name": "Upper Hall / Loft", "x": ux0 + used_w, "y": uy0, "w": b_w - used_w, "h": 4.8,
                "type": "circulation", "level": "Upper Level", "clg": "8'-0\" CLG" if units == "imperial" else "2.44m CLG",
            })
        levels.append({"name": "Upper Level", "elevation_m": 3.0, "offset_x": lot_w + 4.0, "offset_y": 0.0, "rooms": upper_rooms})

    if has_basement:
        by_off = -(lot_h + 4.0)
        bsmt_rooms = [
            {"name": "Rec Room", "x": bx0, "y": by0 + by_off, "w": b_w * 0.65, "h": b_h, "type": "living", "level": "Basement", "clg": "8'-0\" CLG" if units == "imperial" else "2.44m CLG"},
            {"name": "Mechanical & Storage", "x": bx0 + b_w * 0.65, "y": by0 + by_off, "w": b_w * 0.35, "h": b_h, "type": "utility", "level": "Basement", "clg": "8'-0\" CLG" if units == "imperial" else "2.44m CLG"},
        ]
        levels.append({"name": "Basement", "elevation_m": -2.7, "offset_x": 0.0, "offset_y": by_off, "rooms": bsmt_rooms})

    all_rooms = [r for lvl in levels for r in lvl["rooms"]]
    room_schedule = [
        {
            "level": r["level"],
            "name": r["name"],
            "width": _fmt_dim(r["w"], units),
            "depth": _fmt_dim(r["h"], units),
            "area_sqm": round(r["w"] * r["h"], 1),
            "area_sqft": round(r["w"] * r["h"] * 10.7639, 0),
        }
        for r in all_rooms
    ]
    door_schedule = [
        {"mark": f"D{i+1:02d}", "location": r["name"], "width": _fmt_dim(0.9, units), "type": "Single Swing"}
        for i, r in enumerate(all_rooms)
    ]

    lot_poly = [[0.0, 0.0], [lot_w, 0.0], [lot_w, lot_h], [0.0, lot_h]]
    footprint_poly = [[bx0, by0], [bx0 + b_w, by0], [bx0 + b_w, by0 + b_h], [bx0, by0 + b_h]]

    spec: Dict[str, Any] = {
        "mode": "floorplan",
        "prompt": prompt,
        "ruleset_name": ruleset_name,
        "is_rural": is_rural,
        "units": units,
        "setback_m": setback,
        "lot": {"w": lot_w, "h": lot_h, "polygon": lot_poly},
        "building": {"x": bx0, "y": by0, "w": b_w, "h": b_h, "polygon": footprint_poly},
        "levels": levels,
        "schedules": {
            "rooms": room_schedule,
            "doors": door_schedule,
            "fixtures": [
                {"type": "Plumbing Riser / Wet Wall", "count": sum(1 for r in all_rooms if r["type"] in ("kitchen", "bath"))},
                {"type": "HVAC Supply Register", "count": len(all_rooms)},
                {"type": "Electrical Panel (200A)", "count": 1},
            ],
        },
        "legends": [
            {"symbol": "EXT-WALL", "layer": "A-WALL", "description": "200mm (8\") Exterior Wall w/ Hatch"},
            {"symbol": "INT-WALL", "layer": "A-WALL", "description": "115mm (4.5\") Interior Partition"},
            {"symbol": "DOOR", "layer": "A-DOOR", "description": "900mm (36\") Swing Door & Arc"},
            {"symbol": "WINDOW", "layer": "A-GLAZ", "description": "Double-Glazed Window Break"},
            {"symbol": "GRID", "layer": "S-GRID", "description": "Structural Column Gridline"},
            {"symbol": "BEAM", "layer": "S-BEAM", "description": "B1: 3-Ply 1.75x11.875 LVL Beam"},
            {"symbol": "SUP-DUCT", "layer": "M-DUCT-SUP", "description": "16\"x8\" Supply Trunk & Register"},
            {"symbol": "RET-DUCT", "layer": "M-DUCT-RET", "description": "20\"x8\" Return Trunk & Grille"},
            {"symbol": "CW / HW / SAN", "layer": "P-PIPE-*", "description": "Cold (Blue), Hot (Red), Sanitary (Green)"},
            {"symbol": "ELEC", "layer": "E-POWR / E-LITE", "description": "Duplex/GFCI Outlet, Switch & Light"},
        ],
        "disclaimer": CAD_DISCLAIMER,
    }
    return _ollama_enhance_spec(prompt, spec)


def _parse_logo_command(prompt: str, ruleset_name: str, units: str) -> Dict[str, Any]:
    words = [w for w in re.findall(r"[A-Za-z0-9]+", prompt) if w.lower() not in {"create", "generate", "logo", "vector", "badge", "emblem", "sign", "for", "a", "the", "with"}]
    label = " ".join(words[:3]).upper() if words else "OLDHINT"
    monogram = "".join(w[0] for w in words[:2]).upper() if words else "OH"
    return _ollama_enhance_spec(prompt, {
        "mode": "logo",
        "prompt": prompt,
        "ruleset_name": ruleset_name,
        "units": units,
        "label": label,
        "monogram": monogram,
        "canvas": {"w": 12.0, "h": 12.0},
        "legends": [
            {"symbol": "FRAME", "layer": "LOGO_FRAME", "description": "Outer Emblem Border"},
            {"symbol": "OUTLINE", "layer": "LOGO_OUTLINE", "description": "Primary Vector Geometry"},
            {"symbol": "ACCENT", "layer": "LOGO_ACCENT", "description": "Inner Geometric Accent"},
            {"symbol": "TEXT", "layer": "LOGO_TEXT", "description": "Monogram & Signage Text"},
        ],
        "schedules": {"rooms": [], "doors": [], "fixtures": []},
        "disclaimer": CAD_DISCLAIMER,
    })


def parse_cad_command(prompt: str, mode: str = "floorplan", ruleset_name: str = "residential_base.json", units: str = "imperial") -> Dict[str, Any]:
    if mode == "logo":
        return _parse_logo_command(prompt, ruleset_name, units)
    return _parse_floorplan_command(prompt, ruleset_name, units)


def _ensure_layers(doc: ezdxf.document.Drawing, layer_names: List[str]) -> None:
    for name in layer_names:
        if name not in doc.layers:
            style = LAYER_STYLES.get(name, {"color": 7, "linetype": "CONTINUOUS"})
            doc.layers.add(name, color=style["color"])


def export_dxf(spec: Dict[str, Any], out_path: str) -> str:
    doc = ezdxf.new("R2010")
    msp = doc.modelspace()

    if spec["mode"] == "logo":
        _ensure_layers(doc, ["LOGO_FRAME", "LOGO_OUTLINE", "LOGO_ACCENT", "LOGO_TEXT", "G-LEGD", "G-TTLB"])
        cx, cy = 6.0, 6.0
        pts = [(cx + 4.5 * math.cos(math.radians(a + 22.5)), cy + 4.5 * math.sin(math.radians(a + 22.5))) for a in range(0, 360, 45)]
        msp.add_lwpolyline(pts, close=True, dxfattribs={"layer": "LOGO_FRAME"})
        msp.add_circle((cx, cy), radius=3.6, dxfattribs={"layer": "LOGO_OUTLINE"})
        msp.add_circle((cx, cy), radius=3.2, dxfattribs={"layer": "LOGO_ACCENT"})
        msp.add_text(spec["monogram"], dxfattribs={"layer": "LOGO_TEXT", "height": 1.6, "insert": (cx - 1.2, cy - 0.5)})
        msp.add_text(spec["label"], dxfattribs={"layer": "LOGO_TEXT", "height": 0.45, "insert": (cx - 2.0, cy - 2.3)})
        doc.saveas(out_path)
        return out_path

    layers_needed = list(LAYER_STYLES.keys())
    _ensure_layers(doc, layers_needed)

    lot = spec["lot"]
    bldg = spec["building"]
    units = spec.get("units", "imperial")

    # Compliance-required layers
    lot_pts = [(p[0], p[1]) for p in lot["polygon"]]
    msp.add_lwpolyline(lot_pts, close=True, dxfattribs={"layer": "LOT_BOUNDARY"})
    if spec.get("is_rural"):
        msp.add_lwpolyline(lot_pts, close=True, dxfattribs={"layer": "PROPERTY_BOUNDARY"})
        msp.add_circle((lot["w"] - 2.0, lot["h"] - 2.0), radius=1.2, dxfattribs={"layer": "WELL_SETBACK"})
        msp.add_lwpolyline([(1.0, 1.0), (4.0, 1.0), (4.0, 2.5), (1.0, 2.5)], close=True, dxfattribs={"layer": "SEPTIC_FIELD"})
        msp.add_line((0.0, 0.5), (lot["w"], 0.5), dxfattribs={"layer": "ACCESS_ROAD"})

    b_pts = [(p[0], p[1]) for p in bldg["polygon"]]
    msp.add_lwpolyline(b_pts, close=True, dxfattribs={"layer": "BUILDING_FOOTPRINT"})

    for lvl in spec["levels"]:
        ox, oy = lvl["offset_x"], lvl["offset_y"]
        lx, ly, lw, lh = bldg["x"] + ox, bldg["y"] + oy, bldg["w"], bldg["h"]

        # Exterior double-line wall (200mm = 0.2m) with 3D extrusion height (2.74m) for AutoCAD 3D / Revit
        msp.add_lwpolyline([(lx, ly), (lx + lw, ly), (lx + lw, ly + lh), (lx, ly + lh)], close=True, dxfattribs={"layer": "A-WALL", "thickness": 2.74})
        msp.add_lwpolyline([(lx + 0.2, ly + 0.2), (lx + lw - 0.2, ly + 0.2), (lx + lw - 0.2, ly + lh - 0.2), (lx + 0.2, ly + lh - 0.2)], close=True, dxfattribs={"layer": "WALLS", "thickness": 2.74})

        # Structural foundation, gridlines & beams
        msp.add_lwpolyline([(lx - 0.35, ly - 0.35), (lx + lw + 0.35, ly - 0.35), (lx + lw + 0.35, ly + lh + 0.35), (lx - 0.35, ly + lh + 0.35)], close=True, dxfattribs={"layer": "S-FNDN"})
        for idx, gx in enumerate([lx, lx + lw * 0.33, lx + lw * 0.66, lx + lw]):
            msp.add_line((gx, ly - 1.2), (gx, ly + lh + 1.2), dxfattribs={"layer": "S-GRID"})
            msp.add_circle((gx, ly + lh + 1.5), radius=0.3, dxfattribs={"layer": "S-GRID"})
            msp.add_text(chr(65 + idx), dxfattribs={"layer": "S-GRID", "height": 0.25, "insert": (gx - 0.08, ly + lh + 1.4)})
        msp.add_line((lx, ly + lh / 2), (lx + lw, ly + lh / 2), dxfattribs={"layer": "S-BEAM"})
        msp.add_text("B1: 3-PLY 1.75x11.875 LVL", dxfattribs={"layer": "S-BEAM", "height": 0.2, "insert": (lx + 1.0, ly + lh / 2 + 0.15)})

        # HVAC Supply & Return trunks
        msp.add_line((lx + 0.6, ly + lh / 2 + 0.2), (lx + lw - 0.6, ly + lh / 2 + 0.2), dxfattribs={"layer": "M-DUCT-SUP"})
        msp.add_line((lx + 0.6, ly + lh / 2 - 0.2), (lx + lw - 0.6, ly + lh / 2 - 0.2), dxfattribs={"layer": "M-DUCT-RET"})

        for r in lvl["rooms"]:
            rx, ry, rw, rh = r["x"], r["y"], r["w"], r["h"]
            msp.add_lwpolyline([(rx, ry), (rx + rw, ry), (rx + rw, ry + rh), (rx, ry + rh)], close=True, dxfattribs={"layer": "A-WALL"})
            # Door swing
            msp.add_line((rx + 0.4, ry), (rx + 0.4, ry + 0.85), dxfattribs={"layer": "DOORS"})
            msp.add_arc((rx + 0.4, ry), radius=0.85, start_angle=0, end_angle=90, dxfattribs={"layer": "A-DOOR"})
            # Room tag
            msp.add_text(f"{r['name']} ({_fmt_dim(rw, units)}x{_fmt_dim(rh, units)})", dxfattribs={"layer": "A-ANNO", "height": 0.24, "insert": (rx + 0.3, ry + rh / 2)})
            # Electrical & HVAC
            msp.add_circle((rx + rw / 2, ry + rh / 2 + 0.4), radius=0.18, dxfattribs={"layer": "E-LITE"})
            msp.add_circle((rx + 0.25, ry + 0.25), radius=0.12, dxfattribs={"layer": "E-POWR"})
            msp.add_lwpolyline([(rx + rw / 2 - 0.18, ry + rh / 2 - 0.55), (rx + rw / 2 + 0.18, ry + rh / 2 - 0.55), (rx + rw / 2 + 0.18, ry + rh / 2 - 0.25), (rx + rw / 2 - 0.18, ry + rh / 2 - 0.25)], close=True, dxfattribs={"layer": "M-DUCT-SUP"})
            if r["type"] in ("kitchen", "bath"):
                msp.add_circle((rx + rw - 0.4, ry + rh - 0.4), radius=0.18, dxfattribs={"layer": "P-PIPE-CW"})
                msp.add_circle((rx + rw - 0.7, ry + rh - 0.4), radius=0.15, dxfattribs={"layer": "P-PIPE-HW"})
                msp.add_circle((rx + rw - 1.0, ry + rh - 0.4), radius=0.22, dxfattribs={"layer": "P-PIPE-SAN"})

        msp.add_text(f"OVERALL: {_fmt_dim(lw, units)}", dxfattribs={"layer": "DIMENSIONS", "height": 0.32, "insert": (lx + lw / 2 - 1.5, ly - 1.5)})

    # Title block & Legend
    leg_x = lot["w"] * (2 if len(spec["levels"]) >= 2 else 1) + 6.0
    msp.add_text("OLDHINT.COM CAD STUDIO - LEGEND & TITLE BLOCK", dxfattribs={"layer": "G-TTLB", "height": 0.35, "insert": (leg_x, lot["h"])})
    for idx, leg in enumerate(spec.get("legends", [])):
        msp.add_text(f"[{leg['symbol']}] {leg['layer']}: {leg['description']}", dxfattribs={"layer": "G-LEGD", "height": 0.22, "insert": (leg_x, lot["h"] - 0.7 - idx * 0.5)})

    doc.saveas(out_path)
    return out_path


def export_ifc_json(spec: Dict[str, Any], out_path: str) -> Dict[str, Any]:
    layers = ["LOT_BOUNDARY", "BUILDING_FOOTPRINT", "WALLS", "DOORS", "DIMENSIONS", "A-WALL", "A-DOOR", "S-GRID", "M-DUCT-SUP", "P-PIPE-CW", "E-LITE"]
    if spec.get("is_rural"):
        layers.extend(["PROPERTY_BOUNDARY", "WELL_SETBACK", "SEPTIC_FIELD", "ACCESS_ROAD"])

    polygons_by_layer: Dict[str, List[List[List[float]]]] = {}
    if spec["mode"] == "floorplan":
        polygons_by_layer["LOT_BOUNDARY"] = [spec["lot"]["polygon"]]
        polygons_by_layer["BUILDING_FOOTPRINT"] = [spec["building"]["polygon"]]
        if spec.get("is_rural"):
            polygons_by_layer["PROPERTY_BOUNDARY"] = [spec["lot"]["polygon"]]

    ifc_data = {
        "source_type": "ifc_json",
        "length_unit": "FOOT" if spec.get("units") == "imperial" else "METRE",
        "layers": layers,
        "polygons_by_layer": polygons_by_layer,
        "spatial_hierarchy": {
            "project": "oldhint.com CAD Studio",
            "site": spec.get("ruleset_name", "residential_base.json"),
            "storeys": [lvl["name"] for lvl in spec.get("levels", [])],
        },
        "entity_counts": {
            "IfcWall": sum(len(lvl["rooms"]) * 4 for lvl in spec.get("levels", [])),
            "IfcDoor": len(spec.get("schedules", {}).get("doors", [])),
            "IfcSpace": len(spec.get("schedules", {}).get("rooms", [])),
        },
        "schedules": spec.get("schedules", {}),
        "disclaimer": CAD_DISCLAIMER,
    }
    Path(out_path).write_text(json.dumps(ifc_data, indent=2), encoding="utf-8")
    return ifc_data


def export_svg(spec: Dict[str, Any], out_path: Optional[str] = None, visible_layers: Optional[List[str]] = None) -> str:
    """Generate a drafting-grade ARCH-D plotted CAD sheet SVG with discipline groups."""
    if spec["mode"] == "logo":
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" style="background:#0a1124;font-family:monospace">'
            '<rect x="12" y="12" width="576" height="396" fill="none" stroke="#334155" stroke-width="2"/>'
            '<polygon points="220,40 320,82 362,182 320,282 220,324 120,282 78,182 120,82" fill="none" stroke="#38bdf8" stroke-width="3"/>'
            '<circle cx="220" cy="182" r="95" fill="none" stroke="#f8fafc" stroke-width="2.5"/>'
            '<circle cx="220" cy="182" r="82" fill="none" stroke="#facc15" stroke-width="1.5" stroke-dasharray="6 4"/>'
            f'<text x="220" y="198" text-anchor="middle" fill="#f8fafc" font-size="52" font-weight="bold">{spec["monogram"]}</text>'
            f'<text x="220" y="238" text-anchor="middle" fill="#38bdf8" font-size="14">{spec["label"]}</text>'
            '<rect x="400" y="20" width="180" height="380" fill="#0f172a" stroke="#475569" stroke-width="1.5"/>'
            '<text x="412" y="45" fill="#f8fafc" font-size="11" font-weight="bold">OLDHINT CAD STUDIO</text>'
            '<text x="412" y="65" fill="#94a3b8" font-size="9">SHEET: V-101 VECTOR/LOGO</text>'
            '</svg>'
        )
        if out_path:
            Path(out_path).write_text(svg, encoding="utf-8")
        return svg

    # ARCH D-style sheet (1440 x 960)
    W, H = 1440, 960
    scale = 24.0
    levels = spec["levels"]
    units = spec.get("units", "imperial")

    def tx(x: float) -> float:
        return 70.0 + x * scale

    def ty(y: float) -> float:
        return 780.0 - y * scale

    parts: List[str] = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" style="background:#070d19;font-family:monospace">',
        '<defs>',
        '<pattern id="wallHatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="6" stroke="#64748b" stroke-width="1.2"/></pattern>',
        '<marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/></marker>',
        '</defs>',
        # Outer ARCH D Sheet Border + Zone Ticks
        f'<rect x="16" y="16" width="{W-32}" height="{H-32}" fill="none" stroke="#475569" stroke-width="2.5"/>',
        f'<rect x="24" y="24" width="{W-48}" height="{H-48}" fill="none" stroke="#334155" stroke-width="1"/>',
    ]

    # Lot Boundary
    lot = spec["lot"]
    parts.append(
        f'<g id="layer-lot"><rect x="{tx(0):.1f}" y="{ty(lot["h"]):.1f}" width="{lot["w"]*scale:.1f}" height="{lot["h"]*scale:.1f}" '
        'fill="none" stroke="#22c55e" stroke-width="1.2" stroke-dasharray="8 4"/></g>'
    )

    # Architectural, Structural, HVAC, MEP groups
    arch_g, struct_g, hvac_g, mep_g = ['<g id="layer-arch">'], ['<g id="layer-struct">'], ['<g id="layer-hvac">'], ['<g id="layer-mep">']

    for lvl_idx, lvl in enumerate(levels):
        lx = spec["building"]["x"] + lvl["offset_x"]
        ly = spec["building"]["y"] + lvl["offset_y"]
        lw, lh = spec["building"]["w"], spec["building"]["h"]
        px, py, pw, ph = tx(lx), ty(ly + lh), lw * scale, lh * scale

        # Sheet/Level Header + North Arrow
        arch_g.append(f'<text x="{px:.1f}" y="{py - 34:.1f}" fill="#38bdf8" font-size="14" font-weight="bold">{lvl["name"].upper()} PLAN (EL. {_fmt_dim(lvl["elevation_m"], units)})</text>')

        # Double-line Exterior Wall (200mm) with Hatch
        arch_g.append(f'<rect x="{px:.1f}" y="{py:.1f}" width="{pw:.1f}" height="{ph:.1f}" fill="url(#wallHatch)" stroke="#f8fafc" stroke-width="2.2"/>')
        arch_g.append(f'<rect x="{px+5:.1f}" y="{py+5:.1f}" width="{pw-10:.1f}" height="{ph-10:.1f}" fill="#0b1324" stroke="#f8fafc" stroke-width="1.5"/>')

        # Structural: Foundation dashed perimeter, Gridlines A-D / 1-3, LVL Beam, Joist callout
        struct_g.append(f'<rect x="{px-8:.1f}" y="{py-8:.1f}" width="{pw+16:.1f}" height="{ph+16:.1f}" fill="none" stroke="#60a5fa" stroke-width="1.3" stroke-dasharray="6 4"/>')
        for gi, gx in enumerate([lx, lx + lw * 0.33, lx + lw * 0.66, lx + lw]):
            gx_p = tx(gx)
            struct_g.append(f'<line x1="{gx_p:.1f}" y1="{py-22:.1f}" x2="{gx_p:.1f}" y2="{py+ph+22:.1f}" stroke="#64748b" stroke-width="1" stroke-dasharray="10 4 2 4"/>')
            struct_g.append(f'<circle cx="{gx_p:.1f}" cy="{py-28:.1f}" r="9" fill="#0f172a" stroke="#94a3b8" stroke-width="1.2"/>')
            struct_g.append(f'<text x="{gx_p:.1f}" y="{py-24:.1f}" text-anchor="middle" fill="#e2e8f0" font-size="10">{chr(65+gi)}</text>')
        struct_g.append(f'<line x1="{px:.1f}" y1="{py+ph/2:.1f}" x2="{px+pw:.1f}" y2="{py+ph/2:.1f}" stroke="#c084fc" stroke-width="2.5"/>')
        struct_g.append(f'<text x="{px+14:.1f}" y="{py+ph/2-6:.1f}" fill="#d8b4fe" font-size="9">B1: 3-PLY 1.75x11.875 LVL | 16" O.C. I-JOISTS</text>')

        # HVAC: Supply & Return Trunks
        hvac_g.append(f'<rect x="{px+14:.1f}" y="{py+ph/2-7:.1f}" width="{pw-28:.1f}" height="10" fill="#1e3a8a" fill-opacity="0.5" stroke="#38bdf8" stroke-width="1.3"/>')
        hvac_g.append(f'<text x="{px+pw/2:.1f}" y="{py+ph/2-11:.1f}" text-anchor="middle" fill="#7dd3fc" font-size="9">16"x8" SUPPLY TRUNK</text>')
        hvac_g.append(f'<rect x="{px+14:.1f}" y="{py+ph/2+6:.1f}" width="{pw-28:.1f}" height="8" fill="none" stroke="#f87171" stroke-width="1.2" stroke-dasharray="5 3"/>')
        hvac_g.append(f'<text x="{px+pw/2:.1f}" y="{py+ph/2+23:.1f}" text-anchor="middle" fill="#fca5a5" font-size="9">20"x8" RETURN TRUNK</text>')

        # Overall Dimension String
        arch_g.append(f'<line x1="{px:.1f}" y1="{py+ph+18:.1f}" x2="{px+pw:.1f}" y2="{py+ph+18:.1f}" stroke="#f43f5e" stroke-width="1"/>')
        arch_g.append(f'<text x="{px+pw/2:.1f}" y="{py+ph+30:.1f}" text-anchor="middle" fill="#fda4af" font-size="10">OVERALL: {_fmt_dim(lw, units)}</text>')

        # Stairwell with treads + UP/DOWN arrow when multi-storey
        if len(levels) > 1:
            sx, sy, sw, sh = px + pw - 56, py + ph - 44, 44, 34
            arch_g.append(f'<rect x="{sx:.1f}" y="{sy:.1f}" width="{sw}" height="{sh}" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.2"/>')
            for st in range(1, 7):
                arch_g.append(f'<line x1="{sx + st*6:.1f}" y1="{sy:.1f}" x2="{sx + st*6:.1f}" y2="{sy+sh:.1f}" stroke="#64748b" stroke-width="0.9"/>')
            stair_lbl = "UP" if lvl_idx == 0 else "DN"
            arch_g.append(f'<text x="{sx+sw/2:.1f}" y="{sy+sh/2+3:.1f}" text-anchor="middle" fill="#facc15" font-size="8" font-weight="bold">{stair_lbl}</text>')

        # Rooms: interior partitions, door swings, window breaks, fixtures, room tags
        for r in lvl["rooms"]:
            rx, ry, rw, rh = tx(r["x"]), ty(r["y"] + r["h"]), r["w"] * scale, r["h"] * scale
            arch_g.append(f'<rect x="{rx:.1f}" y="{ry:.1f}" width="{rw:.1f}" height="{rh:.1f}" fill="none" stroke="#cbd5e1" stroke-width="2.2"/>')
            # Door swing symbol
            arch_g.append(f'<line x1="{rx+10:.1f}" y1="{ry+rh:.1f}" x2="{rx+10:.1f}" y2="{ry+rh-18:.1f}" stroke="#facc15" stroke-width="1.6"/>')
            arch_g.append(f'<path d="M {rx+10:.1f} {ry+rh-18:.1f} A 18 18 0 0 1 {rx+28:.1f} {ry+rh:.1f}" fill="none" stroke="#facc15" stroke-width="1" stroke-dasharray="3 2"/>')
            # Window symbol on top wall
            arch_g.append(f'<rect x="{rx+rw/2-14:.1f}" y="{ry-2:.1f}" width="28" height="4" fill="#0b1324" stroke="#38bdf8" stroke-width="1.2"/>')
            # Kitchen / Bath fixtures
            if r["type"] == "kitchen":
                arch_g.append(f'<rect x="{rx+6:.1f}" y="{ry+6:.1f}" width="{rw*0.55:.1f}" height="14" fill="none" stroke="#94a3b8" stroke-width="1.1"/>')
                arch_g.append(f'<rect x="{rx+14:.1f}" y="{ry+8:.1f}" width="16" height="10" fill="none" stroke="#38bdf8" stroke-width="1"/>')
            elif r["type"] == "bath":
                arch_g.append(f'<rect x="{rx+6:.1f}" y="{ry+6:.1f}" width="22" height="12" fill="none" stroke="#94a3b8" stroke-width="1"/>')
                arch_g.append(f'<ellipse cx="{rx+17:.1f}" cy="{ry+12:.1f}" rx="6" ry="4" fill="none" stroke="#38bdf8" stroke-width="1"/>')
                arch_g.append(f'<rect x="{rx+rw-28:.1f}" y="{ry+6:.1f}" width="22" height="32" fill="none" stroke="#94a3b8" stroke-width="1"/>')

            # Room Tag Box
            area_lbl = f'{int(round(r["w"]*r["h"]*10.7639))} SF' if units == "imperial" else f'{round(r["w"]*r["h"],1)} m²'
            arch_g.append(f'<rect x="{rx+rw/2-42:.1f}" y="{ry+rh/2-16:.1f}" width="84" height="28" rx="3" fill="#0f172a" fill-opacity="0.85" stroke="#475569" stroke-width="0.9"/>')
            arch_g.append(f'<text x="{rx+rw/2:.1f}" y="{ry+rh/2-4:.1f}" text-anchor="middle" fill="#f8fafc" font-size="9" font-weight="bold">{r["name"]}</text>')
            arch_g.append(f'<text x="{rx+rw/2:.1f}" y="{ry+rh/2+8:.1f}" text-anchor="middle" fill="#94a3b8" font-size="8">{area_lbl} | {r["clg"]}</text>')

            # HVAC Register + MEP Symbols
            hvac_g.append(f'<rect x="{rx+rw/2-6:.1f}" y="{ry+rh/2+16:.1f}" width="12" height="8" fill="none" stroke="#38bdf8" stroke-width="1"/>')
            mep_g.append(f'<circle cx="{rx+rw/2:.1f}" cy="{ry+16:.1f}" r="5" fill="none" stroke="#facc15" stroke-width="1.2"/>')
            mep_g.append(f'<circle cx="{rx+10:.1f}" cy="{ry+10:.1f}" r="3.5" fill="#fb923c"/>')
            if r["type"] in ("kitchen", "bath"):
                mep_g.append(f'<line x1="{rx+rw-12:.1f}" y1="{ry+10:.1f}" x2="{rx+rw-12:.1f}" y2="{ry+rh-10:.1f}" stroke="#3b82f6" stroke-width="1.5"/>')
                mep_g.append(f'<line x1="{rx+rw-8:.1f}" y1="{ry+10:.1f}" x2="{rx+rw-8:.1f}" y2="{ry+rh-10:.1f}" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="4 2"/>')

    arch_g.append("</g>")
    struct_g.append("</g>")
    hvac_g.append("</g>")
    mep_g.append("</g>")
    parts.extend(arch_g + struct_g + hvac_g + mep_g)

    # Right-side Title Block & Graphical Legend (x = 1140..1410)
    parts.append('<g id="layer-titleblock">')
    parts.append('<rect x="1140" y="24" width="276" height="912" fill="#0b1324" stroke="#475569" stroke-width="1.8"/>')
    parts.append('<text x="1156" y="54" fill="#38bdf8" font-size="13" font-weight="bold">LEGEND &amp; SYMBOLS</text>')
    for idx, leg in enumerate(spec.get("legends", [])):
        ly_pos = 80 + idx * 28
        parts.append(f'<rect x="1156" y="{ly_pos-10}" width="18" height="10" fill="none" stroke="#94a3b8" stroke-width="1.2"/>')
        parts.append(f'<text x="1182" y="{ly_pos-2}" fill="#e2e8f0" font-size="9.5">{leg["symbol"]}: {leg["description"]}</text>')

    parts.append('<line x1="1140" y1="680" x2="1416" y2="680" stroke="#475569" stroke-width="1.5"/>')
    parts.append('<text x="1156" y="706" fill="#f8fafc" font-size="14" font-weight="bold">OLDHINT.COM CAD STUDIO</text>')
    parts.append(f'<text x="1156" y="728" fill="#94a3b8" font-size="10">PROJECT: {spec.get("ruleset_name", "residential_base")}</text>')
    parts.append('<text x="1156" y="746" fill="#94a3b8" font-size="10">SHEETS: A-101 / S-101 / M-101 / P-101</text>')
    parts.append(f'<text x="1156" y="764" fill="#94a3b8" font-size="10">DATE: {date.today().isoformat()} | SCALE: NTS</text>')
    parts.append('<rect x="1154" y="786" width="248" height="60" fill="#451a03" fill-opacity="0.4" stroke="#f59e0b" stroke-width="1"/>')
    parts.append('<text x="1162" y="806" fill="#fcd34d" font-size="8.5" font-weight="bold">SCHEMATIC DRAFTING AID ONLY</text>')
    parts.append('<text x="1162" y="822" fill="#fde68a" font-size="8">REQUIRES LICENSED PE / ARCHITECT</text>')
    parts.append('<text x="1162" y="836" fill="#fde68a" font-size="8">REVIEW BEFORE PERMIT SUBMISSION</text>')
    parts.append('</g>')

    parts.append("</svg>")
    svg = "".join(parts)
    if out_path:
        Path(out_path).write_text(svg, encoding="utf-8")
    return svg
