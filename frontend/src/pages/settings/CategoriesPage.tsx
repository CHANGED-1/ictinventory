import { SimpleCrudPage } from "./SimpleCrudPage";
import { FieldGroup, Input, Label, Textarea } from "../../components/ui/Field";
import type { AssetCategory } from "../../types/models";

export function CategoriesPage() {
  return (
    <SimpleCrudPage<AssetCategory>
      resourceKey="categories"
      url="/categories/"
      title="Asset categories"
      subtitle="Each category has a tag prefix used to auto-generate asset tags, e.g. LAP → ICT-LAP-000001."
      emptyForm={{ name: "", tag_prefix: "", description: "" }}
      renderTitle={(c) => c.name}
      columns={[
        { header: "Name", render: (c) => <span className="font-medium text-ink-900">{c.name}</span> },
        { header: "Tag prefix", render: (c) => <span className="font-mono text-xs">{c.tag_prefix}</span> },
      ]}
      FormFields={({ value, onChange }) => (
        <>
          <FieldGroup>
            <Label required>Name</Label>
            <Input required value={value.name ?? ""} onChange={(e) => onChange({ ...value, name: e.target.value })} placeholder="e.g. Laptop" />
          </FieldGroup>
          <FieldGroup>
            <Label required>Tag prefix</Label>
            <Input
              required
              value={value.tag_prefix ?? ""}
              onChange={(e) => onChange({ ...value, tag_prefix: e.target.value.toUpperCase() })}
              placeholder="e.g. LAP"
            />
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
