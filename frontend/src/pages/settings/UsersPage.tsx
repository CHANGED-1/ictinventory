import { useState } from "react";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { FieldGroup, Input, Label, Select } from "../../components/ui/Field";
import { useList } from "../../hooks/useResource";
import { api } from "../../lib/api";
import type { Department, Role, User } from "../../types/models";
import { Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const emptyForm = { username: "", first_name: "", last_name: "", email: "", role: "", department: "", password: "" };

export function UsersPage() {
  const { data: users, isLoading } = useList<User>("users", "/users/");
  const { data: roles } = useList<Role>("roles", "/roles/");
  const { data: departments } = useList<Department>("departments", "/departments/");
  const qc = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/users/", {
        ...form,
        role: form.role || null,
        department: form.department || null,
      });
      qc.invalidateQueries({ queryKey: ["users"] });
      setModalOpen(false);
      setForm(emptyForm);
    } catch {
      setError("Could not create user. Check the username is unique and the password is at least 10 characters.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(user: User) {
    await api.patch(`/users/${user.id}/`, { is_active: !user.is_active });
    qc.invalidateQueries({ queryKey: ["users"] });
  }

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Users & roles"
        subtitle="ICT staff and department contacts who can sign in to the registry."
        actions={<Button onClick={() => setModalOpen(true)}><Plus size={16} /> Add user</Button>}
      />

      <div className="px-8 pb-10">
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-200 text-left text-xs text-ink-500">
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Department</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users?.results.map((u) => (
                <tr key={u.id} className="border-b border-line-200 last:border-0 hover:bg-paper-50">
                  <td className="px-5 py-3">
                    <p className="font-medium text-ink-900">{u.full_name || u.username}</p>
                    <p className="text-xs text-ink-500">{u.email}</p>
                  </td>
                  <td className="px-5 py-3 text-ink-700">{u.role_name || "—"}</td>
                  <td className="px-5 py-3 text-ink-700">{u.department_name || "—"}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${u.is_active ? "bg-status-good-bg text-status-good" : "bg-status-idle-bg text-status-idle"}`}>
                      {u.is_active ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => toggleActive(u)} className="text-xs text-brass-600 hover:text-brass-700 font-medium">
                      {u.is_active ? "Disable" : "Enable"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {isLoading && <p className="text-center text-sm text-ink-400 py-10">Loading…</p>}
        </Card>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add user">
        <form onSubmit={submit}>
          {error && <p className="text-xs text-status-bad bg-status-bad-bg rounded-lg px-3 py-2 mb-4">{error}</p>}
          <div className="grid grid-cols-2 gap-x-4">
            <FieldGroup>
              <Label required>First name</Label>
              <Input required value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
            </FieldGroup>
            <FieldGroup>
              <Label required>Last name</Label>
              <Input required value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
            </FieldGroup>
          </div>
          <FieldGroup>
            <Label required>Username</Label>
            <Input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </FieldGroup>
          <FieldGroup>
            <Label>Email</Label>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </FieldGroup>
          <div className="grid grid-cols-2 gap-x-4">
            <FieldGroup>
              <Label>Role</Label>
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="">— None —</option>
                {roles?.results.map((r) => <option key={r.id} value={r.id}>{r.description || r.name}</option>)}
              </Select>
            </FieldGroup>
            <FieldGroup>
              <Label>Department</Label>
              <Select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                <option value="">— None —</option>
                {departments?.results.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </FieldGroup>
          </div>
          <FieldGroup>
            <Label required>Temporary password</Label>
            <Input type="password" required minLength={10} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </FieldGroup>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create user"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
