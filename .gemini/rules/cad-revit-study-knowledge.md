# AutoCAD & Revit Study Knowledge Base (from `rcd studies`)

This knowledge base is distilled from the `rcd studies` archive (427 PDFs, 133 DWGs, 106 RVTs, 53 RFA families, 7 RTE templates, and 280+ real architectural permit drawings in `chopra arch`). All OldHint CAD/BIM agents must follow these conventions.

## 1. How People Use AutoCAD for Floorplans
1. **Start from a Template (`.dwt`)**: Configure drawing units (Imperial architectural feet/inches or Metric mm), limits, and standard layers before drawing.
2. **Layer & Lineweight Standards** (per `m24/LINE STANDARDS.pptx` & `chopra arch`):
   - `LOT_BOUNDARY` / `PROPERTY_BOUNDARY`: Dashed/phantom heavy boundary lines.
   - `A-WALL` / `A-WALL-EXTR` / `A-WALL-INTR`: Heavy lineweight for exterior walls, medium for interior partitions.
   - `A-DOOR` & `A-WIND`: Thin-to-medium lines with door swing arcs and window sill/frame blocks.
   - `A-FURN` & `A-EQPM`: Thin lines for furniture, kitchen/bath fixtures, and equipment.
   - `A-DIM` & `A-ANNO-TEXT`: Dimension strings, room labels, area callouts, and leader notes.
   - `E-POWR` / `E-LITE` (per `ELECTRICAL ELEMENTS SACHIN.pptx`): Electrical outlets, switches, lighting symbols, and circuiting.
   - `M-DUCT` / `M-HVAC`: Mechanical ductwork, diffusers, and rooftop/furnace equipment.
3. **AutoCAD Blocks (AutoCAD "Families")**:
   - Reusable 2D/3D symbol definitions (doors, windows, furniture, cars, trees, electrical/plumbing symbols, titleblocks).
   - Inserted by reference so updating a block definition updates all instances across the drawing.
4. **Floorplan Sequence**:
   - Draw `LOT_BOUNDARY` -> Setbacks -> Exterior Walls -> Interior Partitions -> Doors & Windows -> Fixtures & Furniture -> Dimensions & Room Tags -> Layout/Paper Space Viewport -> Titleblock (`11x17` or `24x36`) -> Plot to PDF.

## 2. How People Use Revit & BIM
1. **Templates (`.rte`) & Projects (`.rvt`)**:
   - Start from a discipline template (`Starting the Project.rte`, `M23-P4-T.rte`) with preconfigured Levels, Views, View Templates, and Titleblocks.
2. **Revit Families (`.rfa`)**:
   - **System Families**: Built-in host elements (Walls, Floors, Roofs, Ceilings, Stairs, Ducts, Pipes). Modified via Type Properties.
   - **Loadable Families (`.rfa`)**: External component files loaded into projects. Examples from `m 20/family` & `Module 23`:
     - *Furniture & Casework*: `Sofa_-_Couch_living_room_furniture`, `Dinning_Room_Table_and_Chairs`, `office_workstation`, `Mid_Size_Kitchen`, `Bedroom_Teak_Dresser`.
     - *Plumbing & Fixtures*: `Bathroom_Round_Vanity`, `Bathroom_Ceiling_Fan`, `19039_x_10039_Indoor_Swimming_Pool`.
     - *Entourage & Detail Components*: `Entourage_Man_Standing_Casual`, `akrimee_tree_elevations`, `CAR_Mercedes_CL_500_TOP_View_Detail_Component_Familiy`.
     - *Annotation & Titleblocks*: `LBP_B 11 x 17 Horizontal.rfa`.
   - **In-Place Families**: Custom geometry modeled directly inside a single `.rvt` project.
3. **Shared Parameters (`Arch Shared Parameters.txt`)**:
   - GUID-tracked parameters (e.g., `Glass Area`, `AREA` datatype, `Windows` group) shared across families and projects so they can be tagged and scheduled consistently.
4. **Revit Floorplan & Documentation Sequence**:
   - Establish Levels & Structural Grids -> Model Walls, Floors, Roofs -> Place Doors, Windows, and Loadable Families -> Define Rooms & Spaces (`M23-P1 - Spaces.pdf`) -> Route MEP/HVAC (`Lennox Energence` / `Duct`) -> Generate Schedules & Legends -> Place Views on Sheets -> Export PDF / IFC / DXF.
