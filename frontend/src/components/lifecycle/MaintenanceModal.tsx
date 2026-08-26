import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { FieldGroup, Input, Label, Select, Textarea } from "../ui/Field";
import { api } from "../../lib/api";
import type { AssetDetail, MaintenanceType } from "../../types/models";

export function MaintenanceModal({ asset, onClose }: { asset: AssetDetail; onClose: () => void }) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    maintenance_type: "CORRECTIVE" as MaintenanceType,
    problem_description: "",
    service_provider: "",
    technician: "",
    date_reported: new Date().toISOString().slice(0, 10),
    cost: "",
    status: "REPORTED",
    next_service_date: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/maintenance/", {
        asset: asset.id,
        ...form,
        cost: form.cost || null,
        next_service_date: form.next_service_date || null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={`Log maintenance — ${asset.asset_tag}`}>
      <form onSubmit={submit}>
        <FieldGroup>
          <Label required>Problem description</Label>
          <Textarea
            required
            value={form.problem_description}
            onChange={(e) => setForm({ ...form, problem_description: e.target.value })}
            placeholder="e.g. Battery not charging"
          />
        </FieldGroup>
        <div className="grid grid-cols-2 gap-x-4">
          <FieldGroup>
            <Label>Type</Label>
            <Select value={form.maintenance_type} onChange={(e) => setForm({ ...form, maintenance_type: e.target.value as MaintenanceType })}>
              <option value="CORRECTIVE">Corrective</option>
              <option value="PREVENTIVE">Preventive</option>
              <option value="UPGRADE">Upgrade</option>
            </Select>
          </FieldGroup>
          <FieldGroup>
            <Label>Status</Label>
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="REPORTED">Reported</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="COMPLETED">Completed</option>
            </Select>
          </FieldGroup>
          <FieldGroup>
            <Label>Service provider</Label>
            <Input value={form.service_provider} onChange={(e) => setForm({ ...form, service_provider: e.target.value })} />
          </FieldGroup>
          <FieldGroup>
            <Label>Technician</Label>
            <Input value={form.technician} onChange={(e) => setForm({ ...form, technician: e.target.value })} />
          </FieldGroup>
          <FieldGroup>
            <Label required>Date reported</Label>
            <Input type="date" required value={form.date_reported} onChange={(e) => setForm({ ...form, date_reported: e.target.value })} />
          </FieldGroup>
          <FieldGroup>
            <Label>Cost (UGX)</Label>
            <Input type="number" step="0.01" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
          </FieldGroup>
        </div>
        <FieldGroup>
          <Label>Next service date</Label>
          <Input type="date" value={form.next_service_date} onChange={(e) => setForm({ ...form, next_service_date: e.target.value })} />
        </FieldGroup>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Log maintenance"}</Button>
        </div>
      </form>
    </Modal>
  );
}
