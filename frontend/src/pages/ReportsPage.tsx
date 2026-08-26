import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Download } from "lucide-react";
import { api } from "../lib/api";
import { PageHeader } from "../components/PageHeader";
import { Card, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { ASSET_CONDITION_LABELS, ASSET_STATUS_LABELS } from "../types/models";

const REPORTS = [
  { key: "assets-by-department", label: "Assets by department" },
  { key: "assets-by-condition-status", label: "By condition & status" },
  { key: "warranty", label: "Warranty expiry" },
  { key: "maintenance-expenditure", label: "Maintenance expenditure" },
  { key: "disposals", label: "Disposal report" },
  { key: "asset-register", label: "Full asset register" },
] as const;

type ReportKey = (typeof REPORTS)[number]["key"];

export function ReportsPage() {
  const [active, setActive] = useState<ReportKey>("assets-by-department");

  const { data, isLoading } = useQuery({
    queryKey: ["report", active],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    queryFn: async () => (await api.get<any>(`/reports/${active}/`)).data,
  });

  function downloadCsv() {
    if (!data) return;
    const rows = Array.isArray(data) ? data : Object.values(data).flat();
    if (!rows.length || typeof rows[0] !== "object") return;
    const headers = Object.keys(rows[0] as object);
    const csv = [
      headers.join(","),
      ...(rows as Record<string, unknown>[]).map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${active}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Reporting"
        title="Reports"
        subtitle="Guide §19 — register, department, condition/status, warranty, maintenance spend, and disposal reports."
        actions={<Button variant="secondary" onClick={downloadCsv}><Download size={15} /> Export CSV</Button>}
      />

      <div className="px-8 pb-10">
        <div className="flex flex-wrap gap-2 mb-6">
          {REPORTS.map((r) => (
            <button
              key={r.key}
              onClick={() => setActive(r.key)}
              className={`text-sm px-3.5 py-2 rounded-lg font-medium transition-colors ${
                active === r.key ? "bg-ink-900 text-white" : "bg-white border border-line-300 text-ink-700 hover:bg-paper-100"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <Card>
          <CardHeader>
            <h2 className="font-display font-semibold text-sm text-ink-900">
              {REPORTS.find((r) => r.key === active)?.label}
            </h2>
          </CardHeader>
          <div className="p-5">
            {isLoading && <p className="text-sm text-ink-400 py-6 text-center">Loading report…</p>}
            {!isLoading && active === "assets-by-department" && <ByDepartmentReport data={data} />}
            {!isLoading && active === "assets-by-condition-status" && <ByConditionStatusReport data={data} />}
            {!isLoading && active === "warranty" && <WarrantyReport data={data} />}
            {!isLoading && active === "maintenance-expenditure" && <MaintenanceReport data={data} />}
            {!isLoading && active === "disposals" && <DisposalReport data={data} />}
            {!isLoading && active === "asset-register" && <RegisterReport data={data} />}
          </div>
        </Card>
      </div>
    </div>
  );
}

function ByDepartmentReport({ data }: { data: { department__name: string | null; total: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.total));
  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.department__name ?? "none"}>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-ink-700">{d.department__name ?? "Unassigned"}</span>
            <span className="font-mono text-ink-900">{d.total}</span>
          </div>
          <div className="h-1.5 rounded-full bg-paper-100 overflow-hidden">
            <div className="h-full bg-brass-500 rounded-full" style={{ width: `${(d.total / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ByConditionStatusReport({ data }: { data: { by_condition: Record<string, number>; by_status: Record<string, number> } }) {
  return (
    <div className="grid sm:grid-cols-2 gap-8">
      <div>
        <p className="text-xs font-medium text-ink-500 mb-3 uppercase tracking-wide">Condition</p>
        <table className="w-full text-sm">
          <tbody>
            {Object.entries(data.by_condition).map(([k, v]) => (
              <tr key={k} className="border-b border-line-200 last:border-0">
                <td className="py-2 text-ink-700">{ASSET_CONDITION_LABELS[k as keyof typeof ASSET_CONDITION_LABELS] ?? k}</td>
                <td className="py-2 text-right font-mono text-ink-900">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div>
        <p className="text-xs font-medium text-ink-500 mb-3 uppercase tracking-wide">Status</p>
        <table className="w-full text-sm">
          <tbody>
            {Object.entries(data.by_status).map(([k, v]) => (
              <tr key={k} className="border-b border-line-200 last:border-0">
                <td className="py-2 text-ink-700">{ASSET_STATUS_LABELS[k as keyof typeof ASSET_STATUS_LABELS] ?? k}</td>
                <td className="py-2 text-right font-mono text-ink-900">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function WarrantyReport({ data }: { data: Record<string, { asset_tag: string; asset_name: string; warranty_end: string }[]> }) {
  return (
    <div className="grid sm:grid-cols-3 gap-6">
      {Object.entries(data).map(([window, assets]) => (
        <div key={window}>
          <p className="text-xs font-medium text-ink-500 mb-3 uppercase tracking-wide">{window.replace(/_/g, " ")}</p>
          <ul className="space-y-2">
            {assets.map((a) => (
              <li key={a.asset_tag} className="text-xs flex justify-between gap-2">
                <span className="text-ink-700 truncate">{a.asset_name}</span>
                <span className="font-mono text-status-warn shrink-0">{a.warranty_end}</span>
              </li>
            ))}
            {!assets.length && <li className="text-xs text-ink-300 italic">None</li>}
          </ul>
        </div>
      ))}
    </div>
  );
}

function MaintenanceReport({ data }: { data: { total_cost: number; records: { asset__asset_tag: string; date_reported: string; problem_description: string; cost: string | null }[] } }) {
  return (
    <div>
      <p className="text-sm text-ink-700 mb-4">
        Total maintenance spend: <span className="font-mono font-semibold text-ink-900">UGX {Number(data.total_cost).toLocaleString()}</span>
      </p>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-ink-500 border-b border-line-200">
            <th className="py-2 font-medium">Asset</th>
            <th className="py-2 font-medium">Date</th>
            <th className="py-2 font-medium">Problem</th>
            <th className="py-2 font-medium text-right">Cost</th>
          </tr>
        </thead>
        <tbody>
          {data.records.map((r, i) => (
            <tr key={i} className="border-b border-line-200 last:border-0">
              <td className="py-2 font-mono text-xs">{r.asset__asset_tag}</td>
              <td className="py-2 font-mono text-xs text-ink-700">{r.date_reported}</td>
              <td className="py-2 text-ink-700 max-w-xs truncate">{r.problem_description}</td>
              <td className="py-2 text-right text-ink-900">{r.cost ? Number(r.cost).toLocaleString() : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DisposalReport({ data }: { data: { asset__asset_tag: string; disposal_date: string; disposal_method: string; disposal_value: string | null; approved_by__first_name: string | null; approved_by__last_name: string | null }[] }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-xs text-ink-500 border-b border-line-200">
          <th className="py-2 font-medium">Asset</th>
          <th className="py-2 font-medium">Date</th>
          <th className="py-2 font-medium">Method</th>
          <th className="py-2 font-medium">Approved by</th>
          <th className="py-2 font-medium text-right">Value</th>
        </tr>
      </thead>
      <tbody>
        {data.map((r, i) => (
          <tr key={i} className="border-b border-line-200 last:border-0">
            <td className="py-2 font-mono text-xs">{r.asset__asset_tag}</td>
            <td className="py-2 font-mono text-xs text-ink-700">{r.disposal_date}</td>
            <td className="py-2 text-ink-700">{r.disposal_method}</td>
            <td className="py-2 text-ink-700">{[r.approved_by__first_name, r.approved_by__last_name].filter(Boolean).join(" ") || "—"}</td>
            <td className="py-2 text-right text-ink-900">{r.disposal_value ? Number(r.disposal_value).toLocaleString() : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RegisterReport({ data }: { data: { asset_tag: string; category__name: string; brand: string; model: string; serial_number: string | null; current_user__username: string | null; department__name: string | null; status: string }[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-ink-500 border-b border-line-200">
            <th className="py-2 pr-4 font-medium">Tag</th>
            <th className="py-2 pr-4 font-medium">Category</th>
            <th className="py-2 pr-4 font-medium">Brand / Model</th>
            <th className="py-2 pr-4 font-medium">Serial</th>
            <th className="py-2 pr-4 font-medium">User</th>
            <th className="py-2 pr-4 font-medium">Department</th>
            <th className="py-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {data.map((r) => (
            <tr key={r.asset_tag} className="border-b border-line-200 last:border-0">
              <td className="py-2 pr-4 font-mono text-xs">{r.asset_tag}</td>
              <td className="py-2 pr-4 text-ink-700">{r.category__name}</td>
              <td className="py-2 pr-4 text-ink-700">{r.brand} {r.model}</td>
              <td className="py-2 pr-4 font-mono text-xs text-ink-700">{r.serial_number ?? "—"}</td>
              <td className="py-2 pr-4 text-ink-700">{r.current_user__username ?? "—"}</td>
              <td className="py-2 pr-4 text-ink-700">{r.department__name ?? "—"}</td>
              <td className="py-2 text-ink-700">{ASSET_STATUS_LABELS[r.status as keyof typeof ASSET_STATUS_LABELS] ?? r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
