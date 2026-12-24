import ezdxf


def annotate_dxf_with_redlines(
    src_dxf: str,
    dst_dxf: str,
    audit_report: dict,
    redline_layer: str = "REDLINE_FLAGS",
) -> str:
    doc = ezdxf.readfile(src_dxf)
    msp = doc.modelspace()
    layer_name = (redline_layer or "REDLINE_FLAGS").strip()
    if layer_name not in doc.layers:
        layer = doc.layers.add(layer_name)
        layer.color = 1

    violations = audit_report.get("violations") or []
    unlocated_idx = 0
    r = 0.75

    for idx, v in enumerate(violations, start=1):
        loc = v.get("location_xy")
        if isinstance(loc, (list, tuple)) and len(loc) >= 2 and loc[0] is not None and loc[1] is not None:
            x = float(loc[0])
            y = float(loc[1])
        else:
            # Stack drawing-level violations (like missing layers) so markers/labels never overlap
            x = 0.0
            y = -2.5 * (unlocated_idx + 1)
            unlocated_idx += 1

        msp.add_lwpolyline(
            [(x - r, y - r), (x + r, y - r), (x + r, y + r), (x - r, y + r)],
            close=True,
            dxfattribs={"layer": layer_name, "color": 1},
        )
        desc = (v.get("description") or "").strip()
        short_desc = desc if len(desc) <= 72 else f"{desc[:69]}..."
        label = f"{idx}. {v.get('rule_id', 'VIOLATION')}" + (f" - {short_desc}" if short_desc else "")
        msp.add_text(
            label,
            height=0.5,
            dxfattribs={"layer": layer_name, "color": 1},
        ).set_placement((x + r + 0.25, y))

    doc.saveas(dst_dxf)
    return dst_dxf
