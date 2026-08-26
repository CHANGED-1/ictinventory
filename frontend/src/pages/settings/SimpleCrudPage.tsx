import { useState, type ReactNode } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { useCreate, useDelete, useList, useUpdate } from "../../hooks/useResource";

export interface CrudColumn<T> {
  header: string;
  render: (row: T) => ReactNode;
}

/**
 * A generic list + create/edit-modal + delete page for simple reference
 * tables (Departments, Locations, Categories, Suppliers — Technical
 * Guide §5.3–§5.5, §7). `FormFields` renders the modal's form body and
 * receives the in-progress record plus a setter.
 */
export function SimpleCrudPage<T extends { id: number }>({
  resourceKey,
  url,
  title,
  subtitle,
  columns,
  emptyForm,
  FormFields,
  renderTitle,
}: {
  resourceKey: string;
  url: string;
  title: string;
  subtitle: string;
  columns: CrudColumn<T>[];
  emptyForm: Partial<T>;
  FormFields: (props: { value: Partial<T>; onChange: (v: Partial<T>) => void }) => ReactNode;
  renderTitle: (row: T) => string;
}) {
  const { data, isLoading } = useList<T>(resourceKey, url);
  const create = useCreate<T>(resourceKey, url);
  const update = useUpdate<T>(resourceKey, url);
  const del = useDelete(resourceKey, url);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [form, setForm] = useState<Partial<T>>(emptyForm);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(row: T) {
    setEditing(row);
    setForm(row);
    setModalOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) {
      await update.mutateAsync({ id: editing.id, payload: form });
    } else {
      await create.mutateAsync(form);
    }
    setModalOpen(false);
  }

  async function handleDelete(row: T) {
    if (!confirm(`Delete "${renderTitle(row)}"? This cannot be undone.`)) return;
    await del.mutateAsync(row.id);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title={title}
        subtitle={subtitle}
        actions={<Button onClick={openCreate}><Plus size={16} /> Add</Button>}
      />

      <div className="px-8 pb-10">
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-200 text-left text-xs text-ink-500">
                {columns.map((c) => (
                  <th key={c.header} className="px-5 py-3 font-medium">{c.header}</th>
                ))}
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.results.map((row) => (
                <tr key={row.id} className="border-b border-line-200 last:border-0 hover:bg-paper-50">
                  {columns.map((c) => (
                    <td key={c.header} className="px-5 py-3 text-ink-800">{c.render(row)}</td>
                  ))}
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(row)} className="p-1.5 rounded-md text-ink-400 hover:text-ink-900 hover:bg-paper-100">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(row)} className="p-1.5 rounded-md text-ink-400 hover:text-status-bad hover:bg-status-bad-bg">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {isLoading && <p className="text-center text-sm text-ink-400 py-10">Loading…</p>}
          {!isLoading && !data?.results.length && <p className="text-center text-sm text-ink-400 py-10">No records yet.</p>}
        </Card>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit record" : "Add record"}>
        <form onSubmit={submit}>
          <FormFields value={form} onChange={setForm} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? "Save changes" : "Create"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
