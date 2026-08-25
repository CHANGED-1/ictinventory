import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { Card } from "../components/ui/Card";
import { AssetTagChip } from "../components/ui/AssetTagChip";
import { useList } from "../hooks/useResource";
import type { AssetTransfer } from "../types/models";

export function TransfersListPage() {
  const { data, isLoading } = useList<AssetTransfer>("transfers", "/transfers/", { ordering: "-transfer_date" });

  return (
    <div>
      <PageHeader
        eyebrow="Lifecycle"
        title="Transfers"
        subtitle="Administrative movement of assets between departments and locations."
      />
      <div className="px-8 pb-10">
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-200 text-left text-xs text-ink-500">
                <th className="px-5 py-3 font-medium">Asset</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Reason</th>
              </tr>
            </thead>
            <tbody>
              {data?.results.map((t) => (
                <tr key={t.id} className="border-b border-line-200 last:border-0 hover:bg-paper-50">
                  <td className="px-5 py-3">
                    <Link to={`/assets/${t.asset}`}><AssetTagChip tag={t.asset_tag} size="sm" /></Link>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-700">{t.transfer_date}</td>
                  <td className="px-5 py-3 text-ink-800">{t.reason || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {isLoading && <p className="text-center text-sm text-ink-400 py-10">Loading…</p>}
          {!isLoading && !data?.results.length && <p className="text-center text-sm text-ink-400 py-10">No transfers recorded yet.</p>}
        </Card>
      </div>
    </div>
  );
}
