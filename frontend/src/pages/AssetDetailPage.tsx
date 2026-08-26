import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Pencil, QrCode, UserPlus, ArrowLeftRight, Wrench, ClipboardCheck,
  FileText, ShieldAlert, ChevronLeft, Cpu,
} from "lucide-react";
import { api } from "../lib/api";
import type { AssetDetail } from "../types/models";
import { PageHeader } from "../components/PageHeader";
import { AssetTagChip } from "../components/ui/AssetTagChip";
import { AssetConditionBadge, AssetStatusBadge } from "../components/ui/StatusBadge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { AssignModal } from "../components/lifecycle/AssignModal";
import { TransferModal } from "../components/lifecycle/TransferModal";
import { MaintenanceModal } from "../components/lifecycle/MaintenanceModal";
import { AuditModal } from "../components/lifecycle/AuditModal";
import { DisposalModal } from "../components/lifecycle/DisposalModal";
import { DocumentUploadModal } from "../components/lifecycle/DocumentUploadModal";
import { QrModal } from "../components/lifecycle/QrModal";
import { AssignmentsTab } from "../components/lifecycle/AssignmentsTab";
import { TransfersTab } from "../components/lifecycle/TransfersTab";
import { MaintenanceTab } from "../components/lifecycle/MaintenanceTab";
import { DocumentsTab } from "../components/lifecycle/DocumentsTab";
import { AuditsTab } from "../components/lifecycle/AuditsTab";

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "assignments", label: "Assignments" },
  { key: "transfers", label: "Transfers" },
  { key: "maintenance", label: "Maintenance" },
  { key: "documents", label: "Documents" },
  { key: "audits", label: "Audits" },
  { key: "components", label: "Components" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function AssetDetailPage() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [tab, setTab] = useState<TabKey>("overview");
  const [modal, setModal] = useState<null | "assign" | "transfer" | "maintenance" | "audit" | "dispose" | "document" | "qr">(null);

  const { data: asset, isLoading } = useQuery({
    queryKey: ["asset", id],
    queryFn: async () => (await api.get<AssetDetail>(`/assets/${id}/`)).data,
    enabled: Boolean(id),
  });

  function closeAndRefresh() {
    setModal(null);
    qc.invalidateQueries({ queryKey: ["asset", id] });
    qc.invalidateQueries({ queryKey: ["assets"] });
  }

  if (isLoading || !asset) {
    return <div className="px-8 py-10 text-sm text-ink-400">Loading asset…</div>;
  }

  const disposed = asset.status === "DISPOSED";

  return (
    <div>
      <div className="px-8 pt-8">
        <Link to="/assets" className="inline-flex items-center gap-1 text-xs text-ink-500 hover:text-ink-900 mb-4">
          <ChevronLeft size={14} /> Back to asset register
        </Link>
      </div>

      <PageHeader
        eyebrow="Asset"
        title={asset.asset_name}
        subtitle={`${asset.brand} ${asset.model} · ${asset.category_name}`}
        actions={
          <>
            <Button variant="secondary" onClick={() => setModal("qr")}><QrCode size={16} /> QR code</Button>
            <Link to={`/assets/${asset.id}/edit`}>
              <Button variant="secondary"><Pencil size={16} /> Edit</Button>
            </Link>
          </>
        }
      />

      <div className="px-8 pb-10">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <AssetTagChip tag={asset.asset_tag} />
          <AssetStatusBadge status={asset.status} />
          <AssetConditionBadge condition={asset.condition} />
          {asset.warranty_days_remaining !== null && asset.warranty_days_remaining >= 0 && (
            <span className="text-xs text-ink-500">
              Warranty: <span className="font-mono text-ink-700">{asset.warranty_days_remaining} days left</span>
            </span>
          )}
        </div>

        {/* Quick actions */}
        {!disposed && (
          <div className="flex flex-wrap gap-2 mb-6">
            <Button size="sm" variant="secondary" onClick={() => setModal("assign")}>
              <UserPlus size={14} /> Assign
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setModal("transfer")}>
              <ArrowLeftRight size={14} /> Transfer
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setModal("maintenance")}>
              <Wrench size={14} /> Log maintenance
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setModal("audit")}>
              <ClipboardCheck size={14} /> Record audit
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setModal("document")}>
              <FileText size={14} /> Attach document
            </Button>
            <Button size="sm" variant="danger" onClick={() => setModal("dispose")}>
              <ShieldAlert size={14} /> Dispose
            </Button>
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-line-200 mb-6 flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3.5 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors ${
                tab === t.key
                  ? "border-brass-500 text-ink-900"
                  : "border-transparent text-ink-500 hover:text-ink-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "overview" && <OverviewTab asset={asset} />}
        {tab === "assignments" && <AssignmentsTab assetId={asset.id} />}
        {tab === "transfers" && <TransfersTab assetId={asset.id} />}
        {tab === "maintenance" && <MaintenanceTab assetId={asset.id} />}
        {tab === "documents" && <DocumentsTab assetId={asset.id} />}
        {tab === "audits" && <AuditsTab assetId={asset.id} />}
        {tab === "components" && <ComponentsTab asset={asset} />}
      </div>

      {modal === "assign" && <AssignModal asset={asset} onClose={closeAndRefresh} />}
      {modal === "transfer" && <TransferModal asset={asset} onClose={closeAndRefresh} />}
      {modal === "maintenance" && <MaintenanceModal asset={asset} onClose={closeAndRefresh} />}
      {modal === "audit" && <AuditModal asset={asset} onClose={closeAndRefresh} />}
      {modal === "dispose" && <DisposalModal asset={asset} onClose={closeAndRefresh} />}
      {modal === "document" && <DocumentUploadModal asset={asset} onClose={closeAndRefresh} />}
      {modal === "qr" && <QrModal asset={asset} onClose={() => setModal(null)} />}
    </div>
  );
}

function OverviewTab({ asset }: { asset: AssetDetail }) {
  const rows: [string, string][] = [
    ["Asset tag", asset.asset_tag],
    ["Serial number", asset.serial_number || "—"],
    ["Manufacturer", asset.manufacturer || "—"],
    ["Description", asset.description || "—"],
    ["Purchase date", asset.purchase_date || "—"],
    ["Purchase cost", asset.purchase_cost ? `UGX ${Number(asset.purchase_cost).toLocaleString()}` : "—"],
    ["Supplier", asset.supplier_name || "—"],
    ["Warranty start", asset.warranty_start || "—"],
    ["Warranty end", asset.warranty_end || "—"],
    ["Location", asset.location_name || "—"],
    ["Department", asset.department_name || "—"],
    ["Assigned to", asset.current_user_name || "— Unassigned —"],
    ["Operating system", asset.operating_system || "—"],
    ["Hostname", asset.hostname || "—"],
    ["IP address", asset.ip_address || "—"],
    ["MAC address", asset.mac_address || "—"],
    ["Remarks", asset.remarks || "—"],
  ];
  return (
    <Card className="divide-y divide-line-200">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-3 px-5 py-3 text-sm">
          <span className="text-ink-500">{label}</span>
          <span className="col-span-2 text-ink-900">{value}</span>
        </div>
      ))}
    </Card>
  );
}

function ComponentsTab({ asset }: { asset: AssetDetail }) {
  if (!asset.components.length) {
    return (
      <Card className="p-10 text-center">
        <Cpu className="mx-auto mb-3 text-ink-300" size={28} />
        <p className="text-sm text-ink-500">No components recorded for this asset.</p>
        <p className="text-xs text-ink-400 mt-1">Useful for servers and desktops built from replaceable parts.</p>
      </Card>
    );
  }
  return (
    <Card className="overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line-200 text-left text-xs text-ink-500">
            <th className="px-5 py-3 font-medium">Type</th>
            <th className="px-5 py-3 font-medium">Manufacturer / Model</th>
            <th className="px-5 py-3 font-medium">Serial</th>
            <th className="px-5 py-3 font-medium">Capacity</th>
            <th className="px-5 py-3 font-medium">Condition</th>
          </tr>
        </thead>
        <tbody>
          {asset.components.map((c) => (
            <tr key={c.id} className="border-b border-line-200 last:border-0">
              <td className="px-5 py-3 text-ink-900">{c.component_type}</td>
              <td className="px-5 py-3 text-ink-700">{c.manufacturer} {c.model}</td>
              <td className="px-5 py-3 font-mono text-xs text-ink-700">{c.serial_number || "—"}</td>
              <td className="px-5 py-3 text-ink-700">{c.capacity || "—"}</td>
              <td className="px-5 py-3"><AssetConditionBadge condition={c.condition} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
