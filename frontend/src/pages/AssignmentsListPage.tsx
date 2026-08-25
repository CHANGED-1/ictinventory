import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { Card } from "../components/ui/Card";
import { AssetTagChip } from "../components/ui/AssetTagChip";
import { useList } from "../hooks/useResource";
import type { AssetAssignment } from "../types/models";

export function AssignmentsListPage() {
  const { data, isLoading } = useList<AssetAssignment>("assignments", "/assignments/", { ordering: "-assigned_date" });

  return (
    <div>
      <PageHeader
        eyebrow="Lifecycle"
        title="Assignments"
        subtitle="Every asset handover across the organization — open an asset to assign or return one."
      />
      <div className="px-8 pb-10">
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-200 text-left text-xs text-ink-500">
                <th className="px-5 py-3 font-medium">Asset</th>
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">Assigned</th>
                <th className="px-5 py-3 font-medium">Returned</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data?.results.map((a) => (
                <tr key={a.id} className="border-b border-line-200 last:border-0 hover:bg-paper-50">
                  <td className="px-5 py-3">
                    <Link to={`/assets/${a.asset}`}><AssetTagChip tag={a.asset_tag} size="sm" /></Link>
                  </td>
                  <td className="px-5 py-3 text-ink-800">{a.user_name}</td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-700">{a.assigned_date}</td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-700">{a.returned_date ?? "—"}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${a.is_active ? "bg-status-good-bg text-status-good" : "bg-status-idle-bg text-status-idle"}`}>
                      {a.is_active ? "Active" : "Returned"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {isLoading && <p className="text-center text-sm text-ink-400 py-10">Loading…</p>}
          {!isLoading && !data?.results.length && <p className="text-center text-sm text-ink-400 py-10">No assignments recorded yet.</p>}
        </Card>
      </div>
    </div>
  );
}
