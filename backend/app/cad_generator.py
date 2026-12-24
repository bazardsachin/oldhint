import json
import math
import os
import re
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional

import ezdxf

CAD_DISCLAIMER = (
    "SCHEMATIC DRAFTING AID ONLY: Generated architectural, structural, MEP, and HVAC "
    "drawings are conceptual/schematic outputs for early planning and drafting. They must be "
    "reviewed, stamped, and approved by a licensed Professional Engineer (PE) or Architect "
    "before permit submission or construction."
)

# ACI colors for DXF layers
LAYER_STYLES: Dict[str, Dict[str, Any]] = {
    "LOT_BOUNDARY": {"color": 3, "linetype": "DASHED"},
    "PROPERTY_BOUNDARY": {"color": 3, "linetype": "DASHED"},
    "BUILDING_FOOTPRINT": {"color": 4, "linetype": "CONTINUOUS"},
    "WALLS": {"color": 7, "linetype": "CONTINUOUS"},
    "DOORS": {"color": 2, "linetype": "CONTINUOUS"},
    "DIMENSIONS": {"color": 1, "linetype": "CONTINUOUS"},
    "ROOM_LABELS": {"color": 7, "linetype": "CONTINUOUS"},
    "STRUCT_GRID": {"color": 8, "linetype": "CENTER"},
    "STRUCT_FOUNDATION": {"color": 5, "linetype": "DASHED"},
    "STRUCT_BEAMS": {"color": 6, "linetype": "CONTINUOUS"},
    "MEP_PLUMBING": {"color": 4, "linetype": "CONTINUOUS"},
    "MEP_ELECTRICAL": {"color": 2, "linetype": "CONTINUOUS"},
    "MEP_LIGHTING": {"color": 2, "linetype": "DASHED"},
    "HVAC_SUPPLY": {"color": 5, "linetype": "CONTINUOUS"},
    "HVAC_RETURN": {"color": 1, "linetype": "DASHED"},
    "HVAC_DIFFUSERS": {"color": 5, "linetype": "CONTINUOUS"},
    "WELL_SETBACK": {"color": 4, "linetype": "DASHED"},
    "SEPTIC_FIELD": {"color": 30, "linetype": "DASHED"},
    "ACCESS_ROAD": {"color": 8, "linetype": "CONTINUOUS"},
    "LEGENDS": {"color": 7, "linetype": "CONTINUOUS"},
    "TITLE_BLOCK": {"color": 7, "linetype": "CONTINUOUS"},
    "LOGO_FRAME": {"color": 4, "linetype": "CONTINUOUS"},
    "LOGO_OUTLINE": {"color": 7, "linetype": "CONTINUOUS"},
    "LOGO_ACCENT": {"color": 2, "linetype": "CONTINUOUS"},
    "LOGO_TEXT": {"color": 1, "linetype": "CONTINUOUS"},
}


def _ollama_enhance_spec(prompt: str, base_spec: Dict[str, Any]) -> Dict[str, Any]:
    """Optionally refine spec notes/metadata using local Ollama if enabled."""
    if os.environ.get("ENABLE_OLLAMA", "").strip().lower() not in ("1", "true", "yes"):
        return base_spec
    ollama_url = os.environ.get("OLLAMA_URL", "http://localhost:11434/api/generate").strip()
    ollama_model = os.environ.get("OLLAMA_MODEL", "llama3.2").strip()
    try:
        llm_prompt = (
            "You are a CAD/BIM drafting assistant. Given this user request:\n"
            f'"{prompt}"\n'
            "Provide a concise 1-sentence architectural program summary. "
            "Return only plain text."
        )
        req = urllib.request.Request(
            ollama_url,
            data=json.dumps({"model": ollama_model, "prompt": llm_prompt, "stream": False}).encode("utf-8"),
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
    has_living = "living" in lower or True
    has_kitchen = "kitchen" in lower or True
    has_dining = "dining" in lower or True

    # Building footprint in meters (e.g., 14m x 10m)
    b_w = 14.0
    b_h = 10.0
    lot_w = b_w + 2 * (setback + 2.0)
    lot_h = b_h + 2 * (setback + 2.0)
    bx0 = setback + 2.0
    by0 = setback + 2.0

    # Main floor layout (origin at bx0, by0)
    main_rooms: List[Dict[str, Any]] = []
    # Top row of main floor: Kitchen (left), Dining (mid), Living (right)
    # Bottom row of main floor: Den (left), Family Room (mid), Foyer/Mech/Powder (right)
    top_h = 5.2
    bot_h = b_h - top_h
    if has_kitchen:
        main_rooms.append({"name": "Kitchen", "x": bx0, "y": by0 + bot_h, "w": 4.6, "h": top_h, "type": "wet", "level": "Main Floor"})
    if has_dining:
        main_rooms.append({"name": "Dining", "x": bx0 + 4.6, "y": by0 + bot_h, "w": 4.2, "h": top_h, "type": "living", "level": "Main Floor"})
    if has_living:
        main_rooms.append({"name": "Living Room", "x": bx0 + 8.8, "y": by0 + bot_h, "w": b_w - 8.8, "h": top_h, "type": "living", "level": "Main Floor"})

    cur_x = bx0
    if has_den:
        main_rooms.append({"name": "Den", "x": cur_x, "y": by0, "w": 4.0, "h": bot_h, "type": "office", "level": "Main Floor"})
        cur_x += 4.0
    if has_family:
        fam_w = 5.5 if has_den else 7.5
        main_rooms.append({"name": "Family Room", "x": cur_x, "y": by0, "w": fam_w, "h": bot_h, "type": "living", "level": "Main Floor"})
        cur_x += fam_w
    rem_w = (bx0 + b_w) - cur_x
    if rem_w >= 2.0:
        main_rooms.append({"name": "Foyer / Mech", "x": cur_x, "y": by0, "w": rem_w, "h": bot_h, "type": "utility", "level": "Main Floor"})

    levels: List[Dict[str, Any]] = [
        {"name": "Main Floor", "elevation_m": 0.0, "offset_x": 0.0, "offset_y": 0.0, "rooms": main_rooms}
    ]

    # Upper floor placed to the right of Main Floor in 2D CAD sheet space for clear side-by-side viewing
    if has_upper:
        ux0 = bx0 + lot_w + 4.0
        uy0 = by0
        upper_rooms: List[Dict[str, Any]] = []
        # Split upper floor into bedrooms, baths, and optional bonus room
        bed_w = b_w / max(2, bedrooms)
        for i in range(bedrooms):
            bname = "Master Bedroom" if i == 0 else f"Bedroom {i + 1}"
            upper_rooms.append({
                "name": bname,
                "x": ux0 + i * bed_w,
                "y": uy0 + 4.8,
                "w": bed_w,
                "h": b_h - 4.8,
                "type": "bedroom",
                "level": "Upper Level",
            })
        # Bottom row of upper floor: Baths + Bonus Room
        bath_w = 3.2
        for j in range(baths):
            bth_name = "Master Bath" if j == 0 else f"Bath {j + 1}"
            upper_rooms.append({
                "name": bth_name,
                "x": ux0 + j * bath_w,
                "y": uy0,
                "w": bath_w,
                "h": 4.8,
                "type": "wet",
                "level": "Upper Level",
            })
        used_w = baths * bath_w
        if has_bonus and (b_w - used_w) >= 3.0:
            upper_rooms.append({
                "name": "Bonus Room",
                "x": ux0 + used_w,
                "y": uy0,
                "w": b_w - used_w,
                "h": 4.8,
                "type": "living",
                "level": "Upper Level",
            })
        elif (b_w - used_w) >= 2.0:
            upper_rooms.append({
                "name": "Upper Hall / Loft",
                "x": ux0 + used_w,
                "y": uy0,
                "w": b_w - used_w,
                "h": 4.8,
                "type": "circulation",
                "level": "Upper Level",
            })
        levels.append({
            "name": "Upper Level",
            "elevation_m": 3.0,
            "offset_x": lot_w + 4.0,
            "offset_y": 0.0,
            "rooms": upper_rooms,
        })

    if has_basement:
        bx_off = 0.0
        by_off = -(lot_h + 4.0)
        bsmt_rooms = [
            {"name": "Rec Room", "x": bx0 + bx_off, "y": by0 + by_off, "w": b_w * 0.65, "h": b_h, "type": "living", "level": "Basement"},
            {"name": "Mechanical & Storage", "x": bx0 + bx_off + b_w * 0.65, "y": by0 + by_off, "w": b_w * 0.35, "h": b_h, "type": "utility", "level": "Basement"},
        ]
        levels.append({
            "name": "Basement",
            "elevation_m": -2.7,
            "offset_x": bx_off,
            "offset_y": by_off,
            "rooms": bsmt_rooms,
        })

    # Build schedules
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
                {"type": "Plumbing Riser / Wet Wall", "count": sum(1 for r in all_rooms if r["type"] == "wet")},
                {"type": "HVAC Supply Diffuser", "count": len(all_rooms)},
                {"type": "Electrical Panel (200A)", "count": 1},
            ],
        },
        "legends": [
            {"symbol": "WALL", "layer": "WALLS", "description": "Exterior / Interior Partition Wall"},
            {"symbol": "DOOR", "layer": "DOORS", "description": "900mm / 36\" Swing Door"},
            {"symbol": "GRID", "layer": "STRUCT_GRID", "description": "Structural Column Gridline"},
            {"symbol": "PLUMB", "layer": "MEP_PLUMBING", "description": "Wet-Wall & Plumbing Riser"},
            {"symbol": "ELEC", "layer": "MEP_ELECTRICAL", "description": "200A Panel & Outlet Zone"},
            {"symbol": "HVAC", "layer": "HVAC_SUPPLY", "description": "Supply Trunk & Diffuser"},
        ],
        "disclaimer": CAD_DISCLAIMER,
    }
    return _ollama_enhance_spec(prompt, spec)


def _parse_logo_command(prompt: str, ruleset_name: str, units: str) -> Dict[str, Any]:
    # Extract a short title/monogram from prompt
    words = [w for w in re.findall(r"[A-Za-z0-9]+", prompt) if w.lower() not in {"create", "generate", "logo", "vector", "badge", "emblem", "sign", "for", "a", "the", "with"}]
    label = " ".join(words[:3]).upper() if words else "OLDHINT"
    monogram = "".join(w[0] for w in words[:2]).upper() if words else "OH"

    spec: Dict[str, Any] = {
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
    }
    return _ollama_enhance_spec(prompt, spec)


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
        _ensure_layers(doc, ["LOGO_FRAME", "LOGO_OUTLINE", "LOGO_ACCENT", "LOGO_TEXT", "LEGENDS", "TITLE_BLOCK"])
        cx, cy = 6.0, 6.0
        # Outer octagon frame
        pts = [
            (cx + 4.5 * math.cos(math.radians(a + 22.5)), cy + 4.5 * math.sin(math.radians(a + 22.5)))
            for a in range(0, 360, 45)
        ]
        msp.add_lwpolyline(pts, close=True, dxfattribs={"layer": "LOGO_FRAME"})
        msp.add_circle((cx, cy), radius=3.6, dxfattribs={"layer": "LOGO_OUTLINE"})
        msp.add_circle((cx, cy), radius=3.2, dxfattribs={"layer": "LOGO_ACCENT"})
        msp.add_text(spec["monogram"], dxfattribs={"layer": "LOGO_TEXT", "height": 1.6, "insert": (cx - 1.2, cy - 0.5)})
        msp.add_text(spec["label"], dxfattribs={"layer": "LOGO_TEXT", "height": 0.45, "insert": (cx - 2.0, cy - 2.3)})
        msp.add_text("LOGO / VECTOR LEGEND", dxfattribs={"layer": "LEGENDS", "height": 0.35, "insert": (12.5, 10.5)})
        for idx, leg in enumerate(spec.get("legends", [])):
            msp.add_text(f"{leg['symbol']}: {leg['description']}", dxfattribs={"layer": "LEGENDS", "height": 0.25, "insert": (12.5, 9.8 - idx * 0.6)})
        doc.saveas(out_path)
        return out_path

    # Floorplan mode
    layers_needed = [
        "LOT_BOUNDARY", "BUILDING_FOOTPRINT", "WALLS", "DOORS", "DIMENSIONS", "ROOM_LABELS",
        "STRUCT_GRID", "STRUCT_FOUNDATION", "STRUCT_BEAMS",
        "MEP_PLUMBING", "MEP_ELECTRICAL", "MEP_LIGHTING",
        "HVAC_SUPPLY", "HVAC_RETURN", "HVAC_DIFFUSERS",
        "LEGENDS", "TITLE_BLOCK",
    ]
    if spec.get("is_rural"):
        layers_needed.extend(["PROPERTY_BOUNDARY", "WELL_SETBACK", "SEPTIC_FIELD", "ACCESS_ROAD"])
    _ensure_layers(doc, layers_needed)

    lot = spec["lot"]
    bldg = spec["building"]
    units = spec.get("units", "imperial")

    # Lot boundary (and PROPERTY_BOUNDARY if rural)
    lot_pts = [(p[0], p[1]) for p in lot["polygon"]]
    msp.add_lwpolyline(lot_pts, close=True, dxfattribs={"layer": "LOT_BOUNDARY"})
    if spec.get("is_rural"):
        msp.add_lwpolyline(lot_pts, close=True, dxfattribs={"layer": "PROPERTY_BOUNDARY"})
        msp.add_circle((lot["w"] - 2.0, lot["h"] - 2.0), radius=1.2, dxfattribs={"layer": "WELL_SETBACK"})
        msp.add_lwpolyline([(1.0, 1.0), (4.0, 1.0), (4.0, 2.5), (1.0, 2.5)], close=True, dxfattribs={"layer": "SEPTIC_FIELD"})
        msp.add_line((0.0, 0.5), (lot["w"], 0.5), dxfattribs={"layer": "ACCESS_ROAD"})

    # Building footprint
    b_pts = [(p[0], p[1]) for p in bldg["polygon"]]
    msp.add_lwpolyline(b_pts, close=True, dxfattribs={"layer": "BUILDING_FOOTPRINT"})

    for lvl in spec["levels"]:
        ox = lvl["offset_x"]
        oy = lvl["offset_y"]
        lx = bldg["x"] + ox
        ly = bldg["y"] + oy
        lw = bldg["w"]
        lh = bldg["h"]

        # Level tag
        msp.add_text(
            f"{lvl['name'].upper()} (EL. {_fmt_dim(lvl['elevation_m'], units)})",
            dxfattribs={"layer": "ROOM_LABELS", "height": 0.45, "insert": (lx, ly + lh + 0.6)},
        )

        # Structural gridlines & foundation
        msp.add_lwpolyline([(lx - 0.3, ly - 0.3), (lx + lw + 0.3, ly - 0.3), (lx + lw + 0.3, ly + lh + 0.3), (lx - 0.3, ly + lh + 0.3)], close=True, dxfattribs={"layer": "STRUCT_FOUNDATION"})
        for gx in [lx, lx + lw / 2, lx + lw]:
            msp.add_line((gx, ly - 1.0), (gx, ly + lh + 1.0), dxfattribs={"layer": "STRUCT_GRID"})
        msp.add_line((lx, ly + lh / 2), (lx + lw, ly + lh / 2), dxfattribs={"layer": "STRUCT_BEAMS"})

        # HVAC main trunk
        msp.add_line((lx + 0.8, ly + lh / 2), (lx + lw - 0.8, ly + lh / 2), dxfattribs={"layer": "HVAC_SUPPLY"})
        msp.add_line((lx + 0.8, ly + lh / 2 - 0.3), (lx + lw - 0.8, ly + lh / 2 - 0.3), dxfattribs={"layer": "HVAC_RETURN"})

        # Rooms, walls, doors, MEP, HVAC diffusers
        for r in lvl["rooms"]:
            rx, ry, rw, rh = r["x"], r["y"], r["w"], r["h"]
            msp.add_lwpolyline([(rx, ry), (rx + rw, ry), (rx + rw, ry + rh), (rx, ry + rh)], close=True, dxfattribs={"layer": "WALLS"})
            # Door swing
            msp.add_line((rx + 0.4, ry), (rx + 0.4, ry + 0.8), dxfattribs={"layer": "DOORS"})
            msp.add_arc((rx + 0.4, ry), radius=0.8, start_angle=0, end_angle=90, dxfattribs={"layer": "DOORS"})
            # Room label
            msp.add_text(
                f"{r['name']} ({_fmt_dim(rw, units)} x {_fmt_dim(rh, units)})",
                dxfattribs={"layer": "ROOM_LABELS", "height": 0.28, "insert": (rx + 0.3, ry + rh / 2)},
            )
            # Lighting & HVAC diffuser
            msp.add_circle((rx + rw / 2, ry + rh / 2 + 0.4), radius=0.2, dxfattribs={"layer": "MEP_LIGHTING"})
            msp.add_circle((rx + rw / 2, ry + rh / 2 - 0.4), radius=0.18, dxfattribs={"layer": "HVAC_DIFFUSERS"})
            # Electrical outlet
            msp.add_circle((rx + 0.25, ry + 0.25), radius=0.12, dxfattribs={"layer": "MEP_ELECTRICAL"})
            # Plumbing riser for wet rooms
            if r["type"] == "wet":
                msp.add_circle((rx + rw - 0.4, ry + rh - 0.4), radius=0.22, dxfattribs={"layer": "MEP_PLUMBING"})

        # Overall dimensions
        msp.add_text(f"W: {_fmt_dim(lw, units)}", dxfattribs={"layer": "DIMENSIONS", "height": 0.35, "insert": (lx + lw / 2 - 1.0, ly - 0.8)})
        msp.add_text(f"D: {_fmt_dim(lh, units)}", dxfattribs={"layer": "DIMENSIONS", "height": 0.35, "insert": (lx - 2.2, ly + lh / 2)})

    # Legend & Title Block
    leg_x = lot["w"] * (len(spec["levels"]) if len(spec["levels"]) <= 2 else 2) + 8.0
    leg_y = lot["h"]
    msp.add_text("LEGEND & LAYER KEY", dxfattribs={"layer": "LEGENDS", "height": 0.45, "insert": (leg_x, leg_y)})
    for idx, leg in enumerate(spec.get("legends", [])):
        msp.add_text(
            f"[{leg['symbol']}] {leg['layer']}: {leg['description']}",
            dxfattribs={"layer": "LEGENDS", "height": 0.28, "insert": (leg_x, leg_y - 0.7 - idx * 0.55)},
        )

    msp.add_lwpolyline([(leg_x - 0.3, 0.0), (leg_x + 11.0, 0.0), (leg_x + 11.0, 3.0), (leg_x - 0.3, 3.0)], close=True, dxfattribs={"layer": "TITLE_BLOCK"})
    msp.add_text("OLDHINT.COM CAD STUDIO", dxfattribs={"layer": "TITLE_BLOCK", "height": 0.4, "insert": (leg_x, 2.2)})
    msp.add_text("SCHEMATIC ONLY - REQUIRES PE/ARCHITECT STAMP", dxfattribs={"layer": "TITLE_BLOCK", "height": 0.22, "insert": (leg_x, 1.3)})

    doc.saveas(out_path)
    return out_path


def export_ifc_json(spec: Dict[str, Any], out_path: str) -> Dict[str, Any]:
    """Export a BIM/IFC-compatible JSON summary that extract_bim_summary can parse."""
    layers = ["LOT_BOUNDARY", "BUILDING_FOOTPRINT", "WALLS", "DOORS", "DIMENSIONS", "LEGENDS"]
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
    """Generate a blueprint-style SVG preview."""
    if spec["mode"] == "logo":
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" style="background:#0b132b">'
            '<polygon points="200,30 320,80 370,200 320,320 200,370 80,320 30,200 80,80" '
            'fill="none" stroke="#38bdf8" stroke-width="4"/>'
            '<circle cx="200" cy="200" r="120" fill="none" stroke="#f8fafc" stroke-width="3"/>'
            '<circle cx="200" cy="200" r="105" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="6 4"/>'
            f'<text x="200" y="210" text-anchor="middle" fill="#f8fafc" font-size="64" font-family="monospace" font-weight="bold">{spec["monogram"]}</text>'
            f'<text x="200" y="265" text-anchor="middle" fill="#38bdf8" font-size="18" font-family="monospace">{spec["label"]}</text>'
            '</svg>'
        )
        if out_path:
            Path(out_path).write_text(svg, encoding="utf-8")
        return svg

    scale = 20.0
    levels = spec["levels"]
    total_w = max(800, int((spec["lot"]["w"] * min(2, len(levels)) + 16) * scale))
    total_h = max(460, int((spec["lot"]["h"] + 6) * scale))

    def tx(x: float) -> float:
        return (x + 2.0) * scale

    def ty(y: float) -> float:
        return total_h - (y + 3.0) * scale

    parts: List[str] = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {total_w} {total_h}" style="background:#0b132b;font-family:monospace">'
    ]

    lot = spec["lot"]
    parts.append(
        f'<rect x="{tx(0):.1f}" y="{ty(lot["h"]):.1f}" width="{lot["w"]*scale:.1f}" height="{lot["h"]*scale:.1f}" '
        'fill="none" stroke="#22c55e" stroke-width="1.5" stroke-dasharray="6 4"/>'
    )

    for lvl in levels:
        lx = spec["building"]["x"] + lvl["offset_x"]
        ly = spec["building"]["y"] + lvl["offset_y"]
        lw = spec["building"]["w"]
        lh = spec["building"]["h"]
        parts.append(
            f'<text x="{tx(lx):.1f}" y="{ty(ly + lh) - 10:.1f}" fill="#38bdf8" font-size="14" font-weight="bold">'
            f'{lvl["name"].upper()}</text>'
        )
        for r in lvl["rooms"]:
            rx, ry, rw, rh = r["x"], r["y"], r["w"], r["h"]
            parts.append(
                f'<rect x="{tx(rx):.1f}" y="{ty(ry + rh):.1f}" width="{rw*scale:.1f}" height="{rh*scale:.1f}" '
                'fill="#1e293b" fill-opacity="0.45" stroke="#f8fafc" stroke-width="2"/>'
            )
            parts.append(
                f'<text x="{tx(rx + rw/2):.1f}" y="{ty(ry + rh/2):.1f}" text-anchor="middle" fill="#e2e8f0" font-size="11">'
                f'{r["name"]}</text>'
            )
            # HVAC diffuser + MEP dot
            parts.append(f'<circle cx="{tx(rx + rw/2):.1f}" cy="{ty(ry + rh/2) + 14:.1f}" r="3" fill="#38bdf8"/>')
            if r["type"] == "wet":
                parts.append(f'<circle cx="{tx(rx + rw - 0.5):.1f}" cy="{ty(ry + rh - 0.5):.1f}" r="4" fill="#22d3ee"/>')

    parts.append(
        f'<text x="20" y="{total_h - 12}" fill="#94a3b8" font-size="11">'
        'SCHEMATIC DRAFTING AID ONLY - REQUIRES LICENSED PE/ARCHITECT REVIEW</text>'
    )
    parts.append("</svg>")
    svg = "".join(parts)
    if out_path:
        Path(out_path).write_text(svg, encoding="utf-8")
    return svg
