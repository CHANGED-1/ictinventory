import { SimpleCrudPage } from "./SimpleCrudPage";
import { FieldGroup, Input, Label, Textarea } from "../../components/ui/Field";
import type { Supplier } from "../../types/models";

export function SuppliersPage() {
  return (
    <SimpleCrudPage<Supplier>
      resourceKey="suppliers"
      url="/suppliers/"
      title="Suppliers"
      subtitle="Vendors assets are purchased from — powers procurement reporting."
      emptyForm={{ company_name: "", contact_person: "", telephone: "", email: "", address: "", tax_number: "" }}
      renderTitle={(s) => s.company_name}
      columns={[
        { header: "Company", render: (s) => <span className="font-medium text-ink-900">{s.company_name}</span> },
        { header: "Contact", render: (s) => s.contact_person || "—" },
        { header: "Phone", render: (s) => s.telephone || "—" },
        { header: "Email", render: (s) => s.email || "—" },
      ]}
      FormFields={({ value, onChange }) => (
        <>
          <FieldGroup>
            <Label required>Company name</Label>
            <Input required value={value.company_name ?? ""} onChange={(e) => onChange({ ...value, company_name: e.target.value })} />
          </FieldGroup>
          <div className="grid grid-cols-2 gap-x-4">
            <FieldGroup>
              <Label>Contact person</Label>
              <Input value={value.contact_person ?? ""} onChange={(e) => onChange({ ...value, contact_person: e.target.value })} />
            </FieldGroup>
            <FieldGroup>
              <Label>Telephone</Label>
              <Input value={value.telephone ?? ""} onChange={(e) => onChange({ ...value, telephone: e.target.value })} />
            </FieldGroup>
            <FieldGroup>
              <Label>Email</Label>
              <Input type="email" value={value.email ?? ""} onChange={(e) => onChange({ ...value, email: e.target.value })} />
            </FieldGroup>
            <FieldGroup>
              <Label>Tax number</Label>
              <Input value={value.tax_number ?? ""} onChange={(e) => onChange({ ...value, tax_number: e.target.value })} />
            </FieldGroup>
          </div>
          <FieldGroup>
            <Label>Address</Label>
            <Textarea value={value.address ?? ""} onChange={(e) => onChange({ ...value, address: e.target.value })} />
          </FieldGroup>
        </>
      )}
    />
  );
}
