import CadGeneratorPanel from "../components/CadGeneratorPanel";

export const metadata = {
  title: "CAD & BIM Studio | oldhint.com",
  description:
    "Command-driven architectural, structural, MEP, HVAC, and vector CAD/BIM generator with compliance auditing.",
};

export default function CadStudioPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 text-slate-100">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          oldhint.com CAD &amp; BIM Studio
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Enter a plain-English building program or logo/vector prompt to
          generate multi-layer DXF, IFC-JSON, and SVG deliverables with
          automated compliance checking.
        </p>
      </div>
      <CadGeneratorPanel />

      <section className="mt-10 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-lg font-semibold text-white">
          AutoCAD &amp; Revit Floorplan &amp; Family Reference
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Distilled from RCD Studies (427 PDFs, 133 DWGs, 106 RVTs, 53 RFA
          families, and 7 RTE templates). Schematic drafting aid only.
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold text-sky-400">
              AutoCAD Floorplan &amp; Block Workflow
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
              <li>
                <strong>1. Template (.dwt):</strong> Set architectural units,
                limits, and standard layers before drafting.
              </li>
              <li>
                <strong>2. Layer Standards:</strong>{" "}
                <code>LOT_BOUNDARY</code>, <code>A-WALL</code>,{" "}
                <code>A-DOOR</code>, <code>A-WIND</code>, <code>A-FURN</code>,{" "}
                <code>A-DIM</code>, <code>E-POWR</code>, <code>M-DUCT</code>.
              </li>
              <li>
                <strong>3. AutoCAD Blocks (Families):</strong> Reusable 2D/3D
                symbols for doors, windows, furniture, electrical outlets, and
                titleblocks (11x17 / 24x36).
              </li>
              <li>
                <strong>4. Sequence:</strong> Lot boundary &rarr; Setbacks
                &rarr; Exterior/Interior walls &rarr; Doors &amp; windows &rarr;
                Fixtures &rarr; Dimensions &amp; Paper Space plot.
              </li>
            </ul>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold text-emerald-400">
              Revit BIM &amp; Family (.rfa) Workflow
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
              <li>
                <strong>1. Templates (.rte) &amp; Projects (.rvt):</strong>{" "}
                Start with preconfigured Levels, Grids, and View Templates.
              </li>
              <li>
                <strong>2. System Families:</strong> Walls, Floors, Roofs,
                Ceilings, Stairs, and Ducts edited via Type Properties.
              </li>
              <li>
                <strong>3. Loadable Families (.rfa):</strong> Furniture,
                Plumbing, Entourage, Detail Components, and Titleblocks
                (e.g. <code>LBP_B 11 x 17 Horizontal.rfa</code>).
              </li>
              <li>
                <strong>4. Shared Parameters:</strong> GUID-tracked parameters
                (e.g. <code>Glass Area</code>) for consistent schedules and
                tags, exported to PDF, IFC, or DXF.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
