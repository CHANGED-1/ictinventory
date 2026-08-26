import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { FieldGroup, Input, Label, Select, Textarea } from "../ui/Field";
import { api } from "../../lib/api";
import type { AssetDetail, DisposalMethod } from "../../types/models";
import { AlertTriangle } from "lucide-react";

export function DisposalModal({ asset, onClose }: { asset: AssetDetail; onClose: () => void }) {
  const [saving, setSaving] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [form, setForm] = useState({
    disposal_date: new Date().toISOString().slice(0, 10),
    disposal_method: "SCRAP" as DisposalMethod,
    reason: "",
    disposal_value: "",
    recipient: "",
    certificate_number: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/disposals/", {
        asset: asset.id,
        ...form,
        disposal_value: form.disposal_value || null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={`Dispose ${asset.asset_tag}`}>
      <div className="flex items-start gap-2.5 rounded-lg bg-status-bad-bg text-status-bad px-3 py-2.5 mb-4 text-xs">
        <AlertTriangle size={16} className="mt-0.5 shrink-0" />
        This permanently marks the asset as DISPOSED. The record is kept, but the asset will no longer appear
        as available or assignable.
      </div>
      <form onSubmit={submit}>
        <FieldGroup>
          <Label required>Disposal date</Label>
          <Input type="date" required value={form.disposal_date} onChange={(e) => setForm({ ...form, disposal_date: e.target.value })} />
        </FieldGroup>
        <FieldGroup>
          <Label required>Method</Label>
          <Select required value={form.disposal_method} onChange={(e) => setForm({ ...form, disposal_method: e.target.value as DisposalMethod })}>
            <option value="SALE">Sale</option>
            <option value="DONATION">Donation</option>
            <option value="RECYCLE">Recycle</option>
            <option value="SCRAP">Scrap</option>
            <option value="RETURN_TO_SUPPLIER">Return to supplier</option>
            <option value="DESTRUCTION">Destruction</option>
          </Select>
        </FieldGroup>
        <FieldGroup>
          <Label>Reason</Label>
          <Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        </FieldGroup>
        <div className="grid grid-cols-2 gap-x-4">
          <FieldGroup>
            <Label>Disposal value</Label>
            <Input type="number" step="0.01" value={form.disposal_value} onChange={(e) => setForm({ ...form, disposal_value: e.target.value })} />
          </FieldGroup>
          <FieldGroup>
            <Label>Recipient</Label>
            <Input value={form.recipient} onChange={(e) => setForm({ ...form, recipient: e.target.value })} />
          </FieldGroup>
        </div>
        <FieldGroup>
          <Label>Certificate number</Label>
          <Input value={form.certificate_number} onChange={(e) => setForm({ ...form, certificate_number: e.target.value })} />
        </FieldGroup>

        <label className="flex items-start gap-2 text-xs text-ink-600 mb-4">
          <input type="checkbox" className="mt-0.5" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
          I confirm this asset should be permanently marked as disposed.
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="danger" disabled={saving || !confirmed}>
            {saving ? "Processing…" : "Confirm disposal"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
