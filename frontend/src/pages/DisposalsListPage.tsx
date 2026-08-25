import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { Card } from "../components/ui/Card";
import { AssetTagChip } from "../components/ui/AssetTagChip";
import { useList } from "../hooks/useResource";
import type { AssetDisposal } from "../types/models";

const METHOD_LABELS: Record<string, string> = {
  SALE: "Sale", DONATION: "Donation", RECYCLE: "Recycle", SCRAP: "Scrap",
  RETURN_TO_SUPPLIER: "Return to supplier", DESTRUCTION: "Destruction",
};

export function DisposalsListPage() {
  const { data, isLoading } = useList<AssetDisposal>("disposals", "/disposals/", { ordering: "-disposal_date" });

  return (
    <div>
      <PageHeader eyebrow="Lifecycle" title="Disposals" subtitle="Formally retired assets — records are kept permanently." />
      <div className="px-8 pb-10">
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-200 text-left text-xs text-ink-500">
                <th className="px-5 py-3 font-medium">Asset</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Method</th>
                <th className="px-5 py-3 font-medium">Value</th>
              </tr>
            </thead>
            <tbody>
              {data?.results.map((d) => (
                <tr key={d.id} className="border-b border-line-200 last:border-0 hover:bg-paper-50">
                  <td className="px-5 py-3">
                    <Link to={`/assets/${d.asset}`}><AssetTagChip tag={d.asset_tag} size="sm" /></Link>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-700">{d.disposal_date}</td>
                  <td className="px-5 py-3 text-ink-800">{METHOD_LABELS[d.disposal_method]}</td>
                  <td className="px-5 py-3 text-ink-700">{d.disposal_value ? `UGX ${Number(d.disposal_value).toLocaleString()}` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {isLoading && <p className="text-center text-sm text-ink-400 py-10">Loading…</p>}
          {!isLoading && !data?.results.length && <p className="text-center text-sm text-ink-400 py-10">No disposals recorded yet.</p>}
        </Card>
      </div>
    </div>
  );
}
