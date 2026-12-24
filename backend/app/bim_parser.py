import json
import re
from pathlib import Path
from typing import Any


_IFC_ENTITY_RE = re.compile(r"#(\d+)\s*=\s*(IFC[A-Z0-9_]+)\s*\((.*)\)\s*;")
_IFC_LAYER_RE = re.compile(r"IFCPRESENTATIONLAYERASSIGNMENT\s*\(\s*'([^']+)'", re.IGNORECASE)
_IFC_UNIT_RE = re.compile(r"IFCSIUNIT\s*\(\s*\*\s*,\s*\.LENGTHUNIT\.\s*,\s*([.$A-Z0-9_]+)\s*,\s*\.([A-Z0-9_]+)\.", re.IGNORECASE)

_IFC_CATEGORY_TO_LAYERS = {
    "IFCWALL": "WALLS",
    "IFCWALLSTANDARDCASE": "WALLS",
    "IFCDOOR": "DOORS",
    "IFCWINDOW": "WINDOWS",
    "IFCSITE": "LOT_BOUNDARY",
    "IFCBUILDING": "BUILDING_FOOTPRINT",
    "IFCBUILDINGELEMENTPROXY": "BUILDING_FOOTPRINT",
}


def extract_ifc_summary(ifc_path: str) -> dict[str, Any]:
    text = Path(ifc_path).read_text(encoding="utf-8", errors="replace")
    if "ISO-10303-21" not in text and "IFC" not in text.upper():
        raise ValueError("File does not appear to be a valid IFC (STEP) export.")

    entity_counts: dict[str, int] = {}
    layers: set[str] = set()
    length_unit = "UNKNOWN"
    has_project = False
    has_site = False
    has_building = False
    has_storey = False

    for line in text.splitlines():
        line_stripped = line.strip()
        m = _IFC_ENTITY_RE.match(line_stripped)
        if m:
            etype = m.group(2).upper()
            entity_counts[etype] = entity_counts.get(etype, 0) + 1
            if etype == "IFCPROJECT":
                has_project = True
            elif etype == "IFCSITE":
                has_site = True
            elif etype == "IFCBUILDING":
                has_building = True
            elif etype == "IFCBUILDINGSTOREY":
                has_storey = True
            mapped_layer = _IFC_CATEGORY_TO_LAYERS.get(etype)
            if mapped_layer:
                layers.add(mapped_layer)

        lm = _IFC_LAYER_RE.search(line_stripped)
        if lm and lm.group(1).strip():
            layers.add(lm.group(1).strip())

        um = _IFC_UNIT_RE.search(line_stripped)
        if um:
            prefix = um.group(1).strip(".$")
            unit = um.group(2).strip()
            length_unit = f"{prefix}{unit}" if prefix else unit

    text_notes = [
        f"IFC length unit: {length_unit}",
        f"Spatial hierarchy: Project={has_project}, Site={has_site}, Building={has_building}, Storey={has_storey}",
    ]

    return {
        "source_type": "ifc",
        "layers": sorted(layers),
        "entity_counts": entity_counts,
        "length_unit": length_unit,
        "spatial_hierarchy": {
            "project": has_project,
            "site": has_site,
            "building": has_building,
            "storey": has_storey,
        },
        "polygons_by_layer": {},
        "lot_polygon": None,
        "building_polygon": None,
        "blocks": [],
        "text_notes": text_notes,
    }


def extract_revit_json_summary(json_path: str) -> dict[str, Any]:
    raw = json.loads(Path(json_path).read_text(encoding="utf-8"))
    if not isinstance(raw, dict):
        raise ValueError("Revit JSON export must be a JSON object.")

    layers: set[str] = {str(x).strip() for x in (raw.get("layers") or []) if str(x).strip()}
    categories = raw.get("categories") or {}
    if isinstance(categories, dict):
        for k, v in categories.items():
            if v:
                layers.add(str(k).strip())

    polygons_by_layer: dict[str, list] = {}
    lot_pts = raw.get("lot_boundary") or raw.get("property_boundary")
    if isinstance(lot_pts, list) and len(lot_pts) >= 3:
        layer_name = "PROPERTY_BOUNDARY" if raw.get("property_boundary") else "LOT_BOUNDARY"
        polygons_by_layer[layer_name] = [lot_pts]
        layers.add(layer_name)

    bldg_pts = raw.get("building_footprint")
    if isinstance(bldg_pts, list) and len(bldg_pts) >= 3:
        polygons_by_layer["BUILDING_FOOTPRINT"] = [bldg_pts]
        layers.add("BUILDING_FOOTPRINT")

    return {
        "source_type": "revit-json",
        "layers": sorted(layers),
        "entity_counts": categories if isinstance(categories, dict) else {},
        "polygons_by_layer": polygons_by_layer,
        "lot_polygon": lot_pts if isinstance(lot_pts, list) and len(lot_pts) >= 3 else None,
        "lot_layer": "PROPERTY_BOUNDARY" if raw.get("property_boundary") else "LOT_BOUNDARY",
        "building_polygon": bldg_pts if isinstance(bldg_pts, list) and len(bldg_pts) >= 3 else None,
        "building_layer": "BUILDING_FOOTPRINT",
        "blocks": [],
        "text_notes": list(raw.get("notes") or []),
    }


def extract_bim_summary(file_path: str) -> dict[str, Any]:
    suffix = Path(file_path).suffix.lower()
    if suffix == ".ifc":
        return extract_ifc_summary(file_path)
    if suffix == ".json":
        return extract_revit_json_summary(file_path)
    if suffix == ".rvt":
        raise ValueError(
            "Native binary Revit (.rvt) files cannot be parsed directly without Autodesk Revit/APS. "
            "Export your model from Revit as .ifc (File -> Export -> IFC) or as a JSON schedule export."
        )
    raise ValueError(f"Unsupported BIM file extension '{suffix}'. Upload .ifc or .json.")
