# oldhint.com Automated AutoCAD & Revit Drafting & Compliance Checker

## Implemented
- Deterministic DXF layer and Shapely setback audit engine (`ezdxf` + `Shapely`) supporting `LOT_BOUNDARY` / `PROPERTY_BOUNDARY` and multiple building footprints
- Revit / BIM export checker (`POST /api/v1/audit-bim`) supporting `.ifc` (STEP) and Revit JSON schedule exports (note: binary `.rvt` requires export via Revit / APS)
- Dynamic JSON rulesets (`GET /api/v1/rulesets`), violation reporting with entity handles and clearances, and non-overlapping redlined DXF output (`POST /api/v1/audit-dxf`, `GET /api/v1/redlined/{job_id}`)
- Admin command console (`/admin`) with path-safe ruleset controls, sample DXF generation, opt-in local Ollama (`ENABLE_OLLAMA=true`), and GitHub commits

## Roadmap
- Host FastAPI backend and set `NEXT_PUBLIC_API_BASE_URL` in Vercel for live `/cad-checker` and `/admin` audits
- Autodesk Platform Services (APS) integration for direct cloud `.rvt` translation and inspection
- Automated IFC geometry extraction for full 3D setback/clearance verification
