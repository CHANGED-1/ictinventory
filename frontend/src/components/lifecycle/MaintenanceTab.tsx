import { Card } from "../ui/Card";
import { useList } from "../../hooks/useResource";
import type { MaintenanceRecord } from "../../types/models";
import { Wrench } from "lucide-react";

const STATUS_TONE: Record<string, string> = {
  REPORTED: "bg-status-warn-bg text-status-warn",
  IN_PROGRESS: "bg-status-info-bg text-status-info",
  COMPLETED: "bg-status-good-bg text-status-good",
};

export function MaintenanceTab({ assetId }: { assetId: number }) {
  const { data, isLoading } = useList<MaintenanceRecord>("maintenance", "/maintenance/", { asset: assetId, ordering: "-date_reported" });

  if (!isLoading && !data?.results.length) {
    return (
      <Card className="p-10 text-center">
        <Wrench className="mx-auto mb-3 text-ink-300" size={28} />
        <p className="text-sm text-ink-500">No maintenance history yet.</p>
      </Card>
    );
  }

  return (
    <Card className="divide-y divide-line-200">
      {data?.results.map((m) => (
        <div key={m.id} className="px-5 py-4">
          <div className="flex items-center justify-between gap-3 mb-1">
            <p className="text-sm text-ink-900 font-medium">{m.problem_description}</p>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${STATUS_TONE[m.status]}`}>
              {m.status.replace("_", " ")}
            </span>
          </div>
          <p className="text-xs text-ink-500">
            Reported {m.date_reported}
            {m.technician && ` · ${m.technician}`}
            {m.service_provider && ` (${m.service_provider})`}
            {m.cost && ` · UGX ${Number(m.cost).toLocaleString()}`}
          </p>
          {m.solution && <p className="text-xs text-ink-400 mt-1">Resolution: {m.solution}</p>}
        </div>
      ))}
    </Card>
  );
}
