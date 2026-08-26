import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { FieldGroup, Input, Label, Select, Textarea } from "../ui/Field";
import { useList } from "../../hooks/useResource";
import { api } from "../../lib/api";
import type { AssetDetail, AssetCondition, User } from "../../types/models";
import { ASSET_CONDITION_LABELS } from "../../types/models";

export function AssignModal({ asset, onClose }: { asset: AssetDetail; onClose: () => void }) {
  const { data: users } = useList<User>("users", "/users/");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    user: "",
    assigned_date: new Date().toISOString().slice(0, 10),
    condition_at_assignment: asset.condition as AssetCondition,
    remarks: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/assignments/", { asset: asset.id, ...form, user: Number(form.user) });
      onClose();
    } catch {
      setError("Could not save this assignment. This asset may already be actively assigned — return it first.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={`Assign ${asset.asset_tag}`}>
      <form onSubmit={submit}>
        {error && <p className="text-xs text-status-bad bg-status-bad-bg rounded-lg px-3 py-2 mb-4">{error}</p>}
        <FieldGroup>
          <Label required>Assign to</Label>
          <Select required value={form.user} onChange={(e) => setForm({ ...form, user: e.target.value })}>
            <option value="">Select a user</option>
            {users?.results.map((u) => (
              <option key={u.id} value={u.id}>{u.full_name || u.username}</option>
            ))}
          </Select>
        </FieldGroup>
        <FieldGroup>
          <Label required>Assigned date</Label>
          <Input type="date" required value={form.assigned_date} onChange={(e) => setForm({ ...form, assigned_date: e.target.value })} />
        </FieldGroup>
        <FieldGroup>
          <Label required>Condition at assignment</Label>
          <Select
            required
            value={form.condition_at_assignment}
            onChange={(e) => setForm({ ...form, condition_at_assignment: e.target.value as AssetCondition })}
          >
            {Object.entries(ASSET_CONDITION_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </Select>
        </FieldGroup>
        <FieldGroup>
          <Label>Remarks</Label>
          <Textarea value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
        </FieldGroup>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Assign asset"}</Button>
        </div>
      </form>
    </Modal>
  );
}
