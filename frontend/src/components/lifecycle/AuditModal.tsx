import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { FieldGroup, Input, Label, Select, Textarea } from "../ui/Field";
import { useList } from "../../hooks/useResource";
import { api } from "../../lib/api";
import type { AssetDetail, Location, User, AssetCondition, AssetStatus } from "../../types/models";
import { ASSET_CONDITION_LABELS, ASSET_STATUS_LABELS } from "../../types/models";

export function AuditModal({ asset, onClose }: { asset: AssetDetail; onClose: () => void }) {
  const { data: locations } = useList<Location>("locations", "/locations/");
  const { data: users } = useList<User>("users", "/users/");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    audit_date: new Date().toISOString().slice(0, 10),
    actual_location: asset.location?.toString() ?? "",
    actual_user: asset.current_user?.toString() ?? "",
    condition_found: asset.condition as AssetCondition,
    status_found: asset.status as AssetStatus,
    remarks: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/audits/", {
        asset: asset.id,
        audit_date: form.audit_date,
        expected_location: asset.location,
        actual_location: form.actual_location || null,
        expected_user: asset.current_user,
        actual_user: form.actual_user || null,
        condition_found: form.condition_found,
        status_found: form.status_found,
        remarks: form.remarks,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={`Physical audit — ${asset.asset_tag}`}>
      <form onSubmit={submit}>
        <div className="rounded-lg bg-paper-100 px-3 py-2.5 mb-4 text-xs text-ink-600">
          System expects: <strong>{asset.current_user_name || "unassigned"}</strong> at{" "}
          <strong>{asset.location_name || "no location"}</strong>. Record what you actually find.
        </div>
        <FieldGroup>
          <Label required>Audit date</Label>
          <Input type="date" required value={form.audit_date} onChange={(e) => setForm({ ...form, audit_date: e.target.value })} />
        </FieldGroup>
        <div className="grid grid-cols-2 gap-x-4">
          <FieldGroup>
            <Label>Actual location</Label>
            <Select value={form.actual_location} onChange={(e) => setForm({ ...form, actual_location: e.target.value })}>
              <option value="">— None found —</option>
              {locations?.results.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </Select>
          </FieldGroup>
          <FieldGroup>
            <Label>Actual holder</Label>
            <Select value={form.actual_user} onChange={(e) => setForm({ ...form, actual_user: e.target.value })}>
              <option value="">— None found —</option>
              {users?.results.map((u) => <option key={u.id} value={u.id}>{u.full_name || u.username}</option>)}
            </Select>
          </FieldGroup>
          <FieldGroup>
            <Label>Condition found</Label>
            <Select value={form.condition_found} onChange={(e) => setForm({ ...form, condition_found: e.target.value as AssetCondition })}>
              {Object.entries(ASSET_CONDITION_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          </FieldGroup>
          <FieldGroup>
            <Label>Status found</Label>
            <Select value={form.status_found} onChange={(e) => setForm({ ...form, status_found: e.target.value as AssetStatus })}>
              {Object.entries(ASSET_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          </FieldGroup>
        </div>
        <FieldGroup>
          <Label>Remarks</Label>
          <Textarea value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
        </FieldGroup>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Record audit"}</Button>
        </div>
      </form>
    </Modal>
  );
}
