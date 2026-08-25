import { SimpleCrudPage } from "./SimpleCrudPage";
import { FieldGroup, Input, Label, Textarea } from "../../components/ui/Field";
import type { Department } from "../../types/models";

export function DepartmentsPage() {
  return (
    <SimpleCrudPage<Department>
      resourceKey="departments"
      url="/departments/"
      title="Departments"
      subtitle="Organizational units that own and are billed for ICT assets."
      emptyForm={{ name: "", code: "", description: "" }}
      renderTitle={(d) => d.name}
      columns={[
        { header: "Name", render: (d) => <span className="font-medium text-ink-900">{d.name}</span> },
        { header: "Code", render: (d) => <span className="font-mono text-xs">{d.code}</span> },
        { header: "Manager", render: (d) => d.manager_name || "—" },
      ]}
      FormFields={({ value, onChange }) => (
        <>
          <FieldGroup>
            <Label required>Name</Label>
            <Input required value={value.name ?? ""} onChange={(e) => onChange({ ...value, name: e.target.value })} />
          </FieldGroup>
          <FieldGroup>
            <Label required>Code</Label>
            <Input required value={value.code ?? ""} onChange={(e) => onChange({ ...value, code: e.target.value })} placeholder="e.g. FIN" />
          </FieldGroup>
          <FieldGroup>
            <Label>Description</Label>
            <Textarea value={value.description ?? ""} onChange={(e) => onChange({ ...value, description: e.target.value })} />
          </FieldGroup>
        </>
      )}
    />
  );
}
