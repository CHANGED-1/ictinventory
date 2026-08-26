import { Card } from "../ui/Card";
import { useList } from "../../hooks/useResource";
import type { AssetTransfer } from "../../types/models";
import { ArrowLeftRight } from "lucide-react";

export function TransfersTab({ assetId }: { assetId: number }) {
  const { data, isLoading } = useList<AssetTransfer>("transfers", "/transfers/", { asset: assetId, ordering: "-transfer_date" });

  if (!isLoading && !data?.results.length) {
    return (
      <Card className="p-10 text-center">
        <ArrowLeftRight className="mx-auto mb-3 text-ink-300" size={28} />
        <p className="text-sm text-ink-500">No transfers recorded yet.</p>
      </Card>
    );
  }

  return (
    <Card className="divide-y divide-line-200">
      {data?.results.map((t) => (
        <div key={t.id} className="px-5 py-4">
          <p className="text-xs font-mono text-ink-500">{t.transfer_date}</p>
          <p className="text-sm text-ink-900 mt-1">{t.reason || "Administrative transfer"}</p>
          {t.remarks && <p className="text-xs text-ink-400 mt-1">{t.remarks}</p>}
        </div>
      ))}
    </Card>
  );
}
