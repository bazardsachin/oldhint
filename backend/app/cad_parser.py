import ezdxf
from shapely.geometry import Polygon


LOT_LAYER_CANDIDATES = ("LOT_BOUNDARY", "PROPERTY_BOUNDARY", "PARCEL_BOUNDARY", "SITE_BOUNDARY")
BUILDING_LAYER_CANDIDATES = ("BUILDING_FOOTPRINT", "STRUCTURE_FOOTPRINT", "HOUSE_FOOTPRINT", "BUILDING")


def _to_valid_polygon(pts: list[tuple[float, float]]) -> Polygon | None:
    if len(pts) < 3:
        return None
    poly = Polygon(pts)
    if not poly.is_valid:
        poly = poly.buffer(0)
    if poly.is_empty or poly.area <= 0:
        return None
    return poly


def _find_polygons_on_candidates(
    polygon_records_by_layer: dict[str, list[dict]],
    candidates: tuple[str, ...],
) -> list[dict]:
    lookup = {k.upper(): k for k in polygon_records_by_layer}
    found: list[dict] = []
    for cand in candidates:
        actual_key = lookup.get(cand.upper())
        if actual_key:
            found.extend(polygon_records_by_layer[actual_key])
    return found


def extract_cad_summary(dxf_path: str) -> dict:
    doc = ezdxf.readfile(dxf_path)
    msp = doc.modelspace()

    layer_set = {layer.dxf.name for layer in doc.layers}
    polygons_by_layer: dict[str, list[list[tuple[float, float]]]] = {}
    polygon_records_by_layer: dict[str, list[dict]] = {}
    blocks = []
    text_notes = []

    for entity in msp:
        etype = entity.dxftype()
        layer = getattr(entity.dxf, "layer", None)
        handle = getattr(entity.dxf, "handle", None)
        if layer:
            layer_set.add(layer)

        if etype == "LWPOLYLINE" and getattr(entity, "closed", False):
            pts = [(float(p[0]), float(p[1])) for p in entity.get_points("xy")]
            if len(pts) >= 3 and layer:
                polygons_by_layer.setdefault(layer, []).append(pts)
                poly = _to_valid_polygon(pts)
                if poly is not None:
                    polygon_records_by_layer.setdefault(layer, []).append({
                        "layer": layer,
                        "handle": handle,
                        "points": pts,
                        "polygon": poly,
                    })
        elif etype == "INSERT":
            blocks.append({"name": getattr(entity.dxf, "name", ""), "layer": layer, "handle": handle})
        elif etype in ("TEXT", "MTEXT"):
            txt = getattr(entity.dxf, "text", "") or getattr(entity, "text", "")
            if txt:
                text_notes.append(txt)

    lot_records = _find_polygons_on_candidates(polygon_records_by_layer, LOT_LAYER_CANDIDATES)
    lot_records.sort(key=lambda r: r["polygon"].area, reverse=True)
    lot_record = lot_records[0] if lot_records else None

    bldg_records = _find_polygons_on_candidates(polygon_records_by_layer, BUILDING_LAYER_CANDIDATES)
    bldg_records.sort(key=lambda r: r["polygon"].area, reverse=True)
    bldg_record = bldg_records[0] if bldg_records else None

    return {
        "source_type": "dxf",
        "layers": sorted(layer_set),
        "polygons_by_layer": polygons_by_layer,
        "lot_polygon": lot_record["polygon"] if lot_record else None,
        "lot_layer": lot_record["layer"] if lot_record else None,
        "lot_handle": lot_record["handle"] if lot_record else None,
        "building_polygon": bldg_record["polygon"] if bldg_record else None,
        "building_layer": bldg_record["layer"] if bldg_record else None,
        "building_handle": bldg_record["handle"] if bldg_record else None,
        "building_polygons": bldg_records,
        "blocks": blocks,
        "text_notes": text_notes,
    }
