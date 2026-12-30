"""
AutoCAD 2D, AutoCAD 3D, and Autodesk Revit BIM Drafting Standards & Knowledge Base.
Used by OldHint CAD Studio's AI drafter (Gemini / Ollama / Deterministic fallback)
to produce professional, multi-discipline, AIA-layered schematic drawings.
"""

AUTOCAD_REVIT_KNOWLEDGE_BASE = """
=== AUTOCAD 2D & 3D + REVIT BIM PROFESSIONAL DRAFTING STANDARDS ===

1. AIA CAD LAYER STANDARDS (AutoCAD 2D/3D):
   - A-WALL: Exterior walls (200mm / 8" thick, 3D extrusion height 2.74m/9'-0"), Interior partitions (115mm / 4.5" thick).
   - A-DOOR: Door leaves (900mm / 36" single swing, 1500mm double, 760mm bath) + 90-degree swing arcs.
   - A-GLAZ: Window breaks with outer frame + center glazing line.
   - A-FIXT: Kitchen (L/U counter, double-basin sink, 4-burner range, fridge), Bath (toilet tank+bowl, vanity+oval sink, tub/shower), Laundry (W/D).
   - A-DIMS: Overall building dimension strings + room-to-room secondary strings.
   - A-ANNO: Room tags (Name, Area SF/m2, Ceiling Height), North arrow, section markers, stair UP/DOWN arrows.
   - S-GRID: Structural column gridlines (A, B, C, D top; 1, 2, 3, 4 left) with bubble callouts.
   - S-FNDN: Perimeter strip footing (dashed hidden line offset outside exterior wall) + column pads (F1: 24"x24"x10").
   - S-BEAM: Flush/dropped LVL & steel beams (B1: 3-ply 1.75x11.875 LVL) + floor joist direction (16" O.C. I-JOISTS).
   - M-DUCT-SUP / M-DUCT-RET / M-EQPM: Supply trunk (16"x8"), Return trunk (20"x8"), branch registers, AHU/Furnace, HRV, Thermostat.
   - P-PIPE-CW / P-PIPE-HW / P-PIPE-SAN: Cold Water (blue solid), Hot Water (red dashed), Sanitary/Waste (green dash-dot).
   - E-LITE / E-POWR / E-SWCH: Ceiling lights, recessed cans, duplex/GFCI outlets, switches + curved switch legs, 200A panel.
   - G-TTLB / G-LEGD: ARCH-D (24"x36") sheet border, title block, graphical symbol legend.

2. REVIT BIM SPATIAL HIERARCHY (IFC4):
   - IfcProject -> IfcSite -> IfcBuilding -> IfcBuildingStorey (Basement -2.7m, Main Floor 0.0m, Upper Level +3.0m) -> IfcSpace, IfcWall, IfcDoor, IfcWindow, IfcSlab, IfcBeam, IfcStair.
   - Every multi-storey building requires a coordinated stairwell connecting Main Floor (UP) and Upper Level (DOWN).

3. COMPLIANCE & CODE CHECKS:
   - Always include LOT_BOUNDARY (or PROPERTY_BOUNDARY for rural), BUILDING_FOOTPRINT, WALLS, DOORS, DIMENSIONS.
   - Residential setback >= 1.5m; Rural acreage setback >= 6.0m with WELL_SETBACK, SEPTIC_FIELD, ACCESS_ROAD.
"""
