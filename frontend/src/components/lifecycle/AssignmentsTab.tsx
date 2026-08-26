import { Card } from "../ui/Card";
import { useList } from "../../hooks/useResource";
import type { AssetAssignment } from "../../types/models";
import { Users2 } from "lucide-react";

export function AssignmentsTab({ assetId }: { assetId: number }) {
  const { data, isLoading } = useList<AssetAssignment>("assignments", "/assignments/", { asset: assetId, ordering: "-assigned_date" });

  if (!isLoading && !data?.results.length) {
    return (
      <Card className="p-10 text-center">
        <Users2 className="mx-auto mb-3 text-ink-300" size={28} />
        <p className="text-sm text-ink-500">No assignment history yet.</p>
      </Card>
    );
  }

  return (
    <Card className="divide-y divide-line-200">
      {data?.results.map((a) => (
        <div key={a.id} className="px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-ink-900 font-medium">{a.user_name}</p>
            <p className="text-xs text-ink-500 mt-0.5">
              {a.assigned_date} → {a.returned_date ?? "present"}
            </p>
            {a.remarks && <p className="text-xs text-ink-400 mt-1">{a.remarks}</p>}
          </div>
          <span
            className={`text-xs font-medium px-2.5 py-1 rounded-full ${
              a.is_active ? "bg-status-good-bg text-status-good" : "bg-status-idle-bg text-status-idle"
            }`}
          >
            {a.is_active ? "Active" : "Returned"}
          </span>
        </div>
      ))}
    </Card>
  );
}
