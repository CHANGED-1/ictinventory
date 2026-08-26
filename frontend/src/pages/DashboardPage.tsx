import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { DashboardData } from "../types/models";
import { ASSET_STATUS_LABELS } from "../types/models";
import { Card, CardHeader } from "../components/ui/Card";
import { PageHeader } from "../components/PageHeader";
import { AlertTriangle, Boxes, ShieldCheck, Wrench } from "lucide-react";
import { AssetTagChip } from "../components/ui/AssetTagChip";
import { Link } from "react-router-dom";

const STATUS_BAR_COLOR: Record<string, string> = {
  AVAILABLE: "bg-status-info", ASSIGNED: "bg-status-good", IN_REPAIR: "bg-status-warn",
  IN_STORAGE: "bg-status-idle", LOST: "bg-status-bad", STOLEN: "bg-status-bad",
  DAMAGED: "bg-status-bad", DISPOSED: "bg-ink-300", RETIRED: "bg-ink-300",
};

export function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await api.get<DashboardData>("/reports/dashboard/")).data,
  });

  const assigned = data?.status_breakdown.ASSIGNED ?? 0;
  const inRepair = data?.status_breakdown.IN_REPAIR ?? 0;
  const disposed = data?.status_breakdown.DISPOSED ?? 0;
  const maxCategory = Math.max(1, ...(data?.category_breakdown.map((c) => c.total) ?? [1]));
  const maxStatus = Math.max(1, ...Object.values(data?.status_breakdown ?? {}));

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Fleet dashboard"
        subtitle="Live counts across every registered asset, plus what needs attention this week."
      />

      <div className="px-8 pb-10 -mt-2">
        {/* Stat row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon={Boxes} label="Total assets" value={data?.total_assets} loading={isLoading} />
          <StatCard icon={ShieldCheck} label="Assigned" value={assigned} loading={isLoading} tone="good" />
          <StatCard icon={Wrench} label="In repair" value={inRepair} loading={isLoading} tone="warn" />
          <StatCard icon={AlertTriangle} label="Disposed" value={disposed} loading={isLoading} tone="idle" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Status breakdown */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <h2 className="font-display font-semibold text-ink-900 text-sm">By status</h2>
            </CardHeader>
            <div className="p-5 space-y-3">
              {Object.entries(data?.status_breakdown ?? {}).map(([status, count]) => (
                <div key={status}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-ink-700">{ASSET_STATUS_LABELS[status as keyof typeof ASSET_STATUS_LABELS] ?? status}</span>
                    <span className="font-mono text-ink-900">{count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-paper-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${STATUS_BAR_COLOR[status] ?? "bg-ink-500"}`}
                      style={{ width: `${(count / maxStatus) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
              {!isLoading && !Object.keys(data?.status_breakdown ?? {}).length && (
                <EmptyNote text="No assets registered yet." />
              )}
            </div>
          </Card>

          {/* Category breakdown */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <h2 className="font-display font-semibold text-ink-900 text-sm">By category</h2>
            </CardHeader>
            <div className="p-5 space-y-3">
              {data?.category_breakdown.map((c) => (
                <div key={c.category__name ?? "uncategorized"}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-ink-700">{c.category__name ?? "Uncategorized"}</span>
                    <span className="font-mono text-ink-900">{c.total}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-paper-100 overflow-hidden">
                    <div className="h-full rounded-full bg-brass-500" style={{ width: `${(c.total / maxCategory) * 100}%` }} />
                  </div>
                </div>
              ))}
              {!isLoading && !data?.category_breakdown.length && <EmptyNote text="No categories yet." />}
            </div>
          </Card>

          {/* Maintenance due */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <h2 className="font-display font-semibold text-ink-900 text-sm">Maintenance due (14 days)</h2>
            </CardHeader>
            <div className="p-5 space-y-3">
              {data?.maintenance_due.map((m) => (
                <div key={m.asset_tag} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <AssetTagChip tag={m.asset_tag} size="sm" />
                    <p className="text-xs text-ink-500 mt-1 truncate">{m.asset_name}</p>
                  </div>
                  <span className="text-xs font-mono text-status-warn shrink-0">{m.next_service_date}</span>
                </div>
              ))}
              {!isLoading && !data?.maintenance_due.length && <EmptyNote text="Nothing due soon." />}
            </div>
          </Card>
        </div>

        {/* Warranty alerts */}
        <Card className="mt-6">
          <CardHeader>
            <h2 className="font-display font-semibold text-ink-900 text-sm">Warranty alerts</h2>
            <Link to="/reports" className="text-xs text-brass-600 hover:text-brass-700 font-medium">
              View full report →
            </Link>
          </CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line-200">
            {data?.warranty_alerts.map((window) => (
              <div key={window.within_days} className="p-5">
                <p className="text-xs text-ink-500 mb-3">
                  Expiring within <span className="font-mono text-ink-900">{window.within_days}</span> days
                  <span className="ml-2 inline-flex items-center rounded-full bg-status-warn-bg text-status-warn px-2 py-0.5 text-[11px] font-medium">
                    {window.count}
                  </span>
                </p>
                <ul className="space-y-2">
                  {window.assets.slice(0, 5).map((a) => (
                    <li key={a.asset_tag} className="flex items-center justify-between text-xs">
                      <span className="text-ink-700 truncate">{a.asset_name}</span>
                      <span className="font-mono text-status-warn shrink-0 ml-2">{a.days_remaining}d</span>
                    </li>
                  ))}
                  {!window.assets.length && <li className="text-xs text-ink-300">None</li>}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon, label, value, loading, tone = "info",
}: {
  icon: typeof Boxes; label: string; value?: number; loading: boolean;
  tone?: "good" | "warn" | "idle" | "info";
}) {
  const toneClass = {
    good: "bg-status-good-bg text-status-good",
    warn: "bg-status-warn-bg text-status-warn",
    idle: "bg-status-idle-bg text-status-idle",
    info: "bg-status-info-bg text-status-info",
  }[tone];

  return (
    <Card className="p-5">
      <div className={`h-9 w-9 rounded-lg grid place-items-center mb-3 ${toneClass}`}>
        <Icon size={18} />
      </div>
      <p className="text-2xl font-display font-semibold text-ink-900">
        {loading ? "—" : value ?? 0}
      </p>
      <p className="text-xs text-ink-500 mt-0.5">{label}</p>
    </Card>
  );
}

function EmptyNote({ text }: { text: string }) {
  return <p className="text-xs text-ink-300 italic">{text}</p>;
}
