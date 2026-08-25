import { Link } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Card } from "../components/ui/Card";
import { AssetTagChip } from "../components/ui/AssetTagChip";
import { useList } from "../hooks/useResource";
import type { AssetAudit } from "../types/models";

export function AuditsListPage() {
  const { data, isLoading } = useList<AssetAudit>("audits", "/audits/", { ordering: "-audit_date" });
  const discrepancies = data?.results.filter((a) => !a.verified).length ?? 0;

  return (
    <div>
      <PageHeader
        eyebrow="Lifecycle"
        title="Physical audits"
        subtitle={discrepancies > 0 ? `${discrepancies} discrepancy${discrepancies === 1 ? "" : "ies"} flagged across recent audits.` : "Periodic physical verification against system records."}
      />
      <div className="px-8 pb-10">
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-200 text-left text-xs text-ink-500">
                <th className="px-5 py-3 font-medium">Asset</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Result</th>
              </tr>
            </thead>
            <tbody>
              {data?.results.map((a) => (
                <tr key={a.id} className="border-b border-line-200 last:border-0 hover:bg-paper-50">
                  <td className="px-5 py-3">
                    <Link to={`/assets/${a.asset}`}><AssetTagChip tag={a.asset_tag} size="sm" /></Link>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-700">{a.audit_date}</td>
                  <td className="px-5 py-3">
                    {a.verified ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-status-good bg-status-good-bg px-2.5 py-1 rounded-full">
                        <CheckCircle2 size={13} /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-status-bad bg-status-bad-bg px-2.5 py-1 rounded-full">
                        <XCircle size={13} /> Discrepancy
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {isLoading && <p className="text-center text-sm text-ink-400 py-10">Loading…</p>}
          {!isLoading && !data?.results.length && <p className="text-center text-sm text-ink-400 py-10">No audits recorded yet.</p>}
        </Card>
      </div>
    </div>
  );
}
