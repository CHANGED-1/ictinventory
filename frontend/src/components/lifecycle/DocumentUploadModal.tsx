import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { FieldGroup, Label, Select } from "../ui/Field";
import { api } from "../../lib/api";
import type { AssetDetail, DocumentType } from "../../types/models";
import { Upload } from "lucide-react";

export function DocumentUploadModal({ asset, onClose }: { asset: AssetDetail; onClose: () => void }) {
  const [saving, setSaving] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<DocumentType>("INVOICE");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setSaving(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("asset", String(asset.id));
      formData.append("document_type", documentType);
      formData.append("file", file);
      await api.post("/documents/", formData, { headers: { "Content-Type": "multipart/form-data" } });
      onClose();
    } catch {
      setError("Upload failed. Check the file and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={`Attach document — ${asset.asset_tag}`}>
      <form onSubmit={submit}>
        {error && <p className="text-xs text-status-bad bg-status-bad-bg rounded-lg px-3 py-2 mb-4">{error}</p>}
        <FieldGroup>
          <Label required>Document type</Label>
          <Select value={documentType} onChange={(e) => setDocumentType(e.target.value as DocumentType)}>
            <option value="INVOICE">Purchase invoice</option>
            <option value="WARRANTY_CERT">Warranty certificate</option>
            <option value="DELIVERY_NOTE">Delivery note</option>
            <option value="HANDOVER_FORM">Handover form</option>
            <option value="MAINTENANCE_RECEIPT">Maintenance receipt</option>
            <option value="DISPOSAL_CERT">Disposal certificate</option>
            <option value="PROCUREMENT_DOC">Procurement document</option>
            <option value="OTHER">Other</option>
          </Select>
        </FieldGroup>
        <FieldGroup>
          <Label required>File</Label>
          <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-line-300 rounded-lg py-8 cursor-pointer hover:border-brass-500 transition-colors">
            <Upload size={20} className="text-ink-400" />
            <span className="text-xs text-ink-500">{file ? file.name : "Click to choose a file"}</span>
            <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
          </label>
        </FieldGroup>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving || !file}>{saving ? "Uploading…" : "Upload document"}</Button>
        </div>
      </form>
    </Modal>
  );
}
