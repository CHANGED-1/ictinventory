import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { Card } from "../components/ui/Card";
import { AssetTagChip } from "../components/ui/AssetTagChip";
import { useList } from "../hooks/useResource";
import type { MaintenanceRecord } from "../types/models";

const STATUS_TONE: Record<string, string> = {
  REPORTED: "bg-status-warn-bg text-status-warn",
  IN_PROGRESS: "bg-status-info-bg text-status-info",
  COMPLETED: "bg-status-good-bg text-status-good",
};

export function MaintenanceListPage() {
  const { data, isLoading } = useList<MaintenanceRecord>("maintenance", "/maintenance/", { ordering: "-date_reported" });

  return (
    <div>
      <PageHeader
        eyebrow="Lifecycle"
        title="Maintenance"
        subtitle="Every repair and service event, across all assets."
      />
      <div className="px-8 pb-10">
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-200 text-left text-xs text-ink-500">
                <th className="px-5 py-3 font-medium">Asset</th>
                <th className="px-5 py-3 font-medium">Problem</th>
                <th className="px-5 py-3 font-medium">Reported</th>
                <th className="px-5 py-3 font-medium">Cost</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data?.results.map((m) => (
                <tr key={m.id} className="border-b border-line-200 last:border-0 hover:bg-paper-50">
                  <td className="px-5 py-3">
                    <Link to={`/assets/${m.asset}`}><AssetTagChip tag={m.asset_tag} size="sm" /></Link>
                  </td>
                  <td className="px-5 py-3 text-ink-800 max-w-xs truncate">{m.problem_description}</td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-700">{m.date_reported}</td>
                  <td className="px-5 py-3 text-ink-700">{m.cost ? `UGX ${Number(m.cost).toLocaleString()}` : "—"}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_TONE[m.status]}`}>{m.status.replace("_", " ")}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {isLoading && <p className="text-center text-sm text-ink-400 py-10">Loading…</p>}
          {!isLoading && !data?.results.length && <p className="text-center text-sm text-ink-400 py-10">No maintenance recorded yet.</p>}
        </Card>
      </div>
    </div>
  );
}
