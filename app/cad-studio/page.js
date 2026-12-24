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
    </main>
  );
}
