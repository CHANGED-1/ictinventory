import { Card } from "../ui/Card";
import { useList } from "../../hooks/useResource";
import type { AssetAudit } from "../../types/models";
import { ClipboardCheck, CheckCircle2, XCircle } from "lucide-react";

export function AuditsTab({ assetId }: { assetId: number }) {
  const { data, isLoading } = useList<AssetAudit>("audits", "/audits/", { asset: assetId, ordering: "-audit_date" });

  if (!isLoading && !data?.results.length) {
    return (
      <Card className="p-10 text-center">
        <ClipboardCheck className="mx-auto mb-3 text-ink-300" size={28} />
        <p className="text-sm text-ink-500">No physical audits recorded yet.</p>
      </Card>
    );
  }

  return (
    <Card className="divide-y divide-line-200">
      {data?.results.map((a) => (
        <div key={a.id} className="px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-ink-900">{a.audit_date}</p>
            {a.remarks && <p className="text-xs text-ink-400 mt-1">{a.remarks}</p>}
          </div>
          {a.verified ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-status-good bg-status-good-bg px-2.5 py-1 rounded-full">
              <CheckCircle2 size={13} /> Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-status-bad bg-status-bad-bg px-2.5 py-1 rounded-full">
              <XCircle size={13} /> Discrepancy
            </span>
          )}
        </div>
      ))}
    </Card>
  );
}
