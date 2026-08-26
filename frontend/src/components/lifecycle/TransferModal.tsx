import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { FieldGroup, Input, Label, Select, Textarea } from "../ui/Field";
import { useList } from "../../hooks/useResource";
import { api } from "../../lib/api";
import type { AssetDetail, Department, Location } from "../../types/models";

export function TransferModal({ asset, onClose }: { asset: AssetDetail; onClose: () => void }) {
  const { data: departments } = useList<Department>("departments", "/departments/");
  const { data: locations } = useList<Location>("locations", "/locations/");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    to_department: asset.department?.toString() ?? "",
    to_location: asset.location?.toString() ?? "",
    transfer_date: new Date().toISOString().slice(0, 10),
    reason: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/transfers/", {
        asset: asset.id,
        from_department: asset.department,
        to_department: form.to_department || null,
        from_location: asset.location,
        to_location: form.to_location || null,
        transfer_date: form.transfer_date,
        reason: form.reason,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={`Transfer ${asset.asset_tag}`}>
      <form onSubmit={submit}>
        <div className="rounded-lg bg-paper-100 px-3 py-2.5 mb-4 text-xs text-ink-600">
          Currently in <strong>{asset.department_name || "no department"}</strong> at{" "}
          <strong>{asset.location_name || "no location"}</strong>.
        </div>
        <FieldGroup>
          <Label>New department</Label>
          <Select value={form.to_department} onChange={(e) => setForm({ ...form, to_department: e.target.value })}>
            <option value="">— No change —</option>
            {departments?.results.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </Select>
        </FieldGroup>
        <FieldGroup>
          <Label>New location</Label>
          <Select value={form.to_location} onChange={(e) => setForm({ ...form, to_location: e.target.value })}>
            <option value="">— No change —</option>
            {locations?.results.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </Select>
        </FieldGroup>
        <FieldGroup>
          <Label required>Transfer date</Label>
          <Input type="date" required value={form.transfer_date} onChange={(e) => setForm({ ...form, transfer_date: e.target.value })} />
        </FieldGroup>
        <FieldGroup>
          <Label>Reason</Label>
          <Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        </FieldGroup>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Record transfer"}</Button>
        </div>
      </form>
    </Modal>
  );
}
