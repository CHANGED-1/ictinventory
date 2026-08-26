import { Card } from "../ui/Card";
import { useList } from "../../hooks/useResource";
import type { AssetDocument } from "../../types/models";
import { FileText, Download } from "lucide-react";

const DOC_LABELS: Record<string, string> = {
  INVOICE: "Purchase Invoice", WARRANTY_CERT: "Warranty Certificate", DELIVERY_NOTE: "Delivery Note",
  HANDOVER_FORM: "Handover Form", MAINTENANCE_RECEIPT: "Maintenance Receipt",
  DISPOSAL_CERT: "Disposal Certificate", PROCUREMENT_DOC: "Procurement Document", OTHER: "Other",
};

export function DocumentsTab({ assetId }: { assetId: number }) {
  const { data, isLoading } = useList<AssetDocument>("documents", "/documents/", { asset: assetId });

  if (!isLoading && !data?.results.length) {
    return (
      <Card className="p-10 text-center">
        <FileText className="mx-auto mb-3 text-ink-300" size={28} />
        <p className="text-sm text-ink-500">No documents attached yet.</p>
        <p className="text-xs text-ink-400 mt-1">Invoices, warranty certificates, handover forms, and more.</p>
      </Card>
    );
  }

  return (
    <Card className="divide-y divide-line-200">
      {data?.results.map((d) => (
        <a
          key={d.id}
          href={d.file}
          target="_blank"
          rel="noreferrer"
          className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-paper-50 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-paper-100 grid place-items-center shrink-0">
              <FileText size={16} className="text-ink-500" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-ink-900 truncate">{d.file_name}</p>
              <p className="text-xs text-ink-500">{DOC_LABELS[d.document_type]} · {new Date(d.uploaded_at).toLocaleDateString()}</p>
            </div>
          </div>
          <Download size={16} className="text-ink-300 shrink-0" />
        </a>
      ))}
    </Card>
  );
}
