import { SimpleCrudPage } from "./SimpleCrudPage";
import { FieldGroup, Input, Label, Textarea } from "../../components/ui/Field";
import type { Location } from "../../types/models";

export function LocationsPage() {
  return (
    <SimpleCrudPage<Location>
      resourceKey="locations"
      url="/locations/"
      title="Locations"
      subtitle="Physical building / floor / room granularity for asset placement."
      emptyForm={{ name: "", building: "", floor: "", room: "", description: "" }}
      renderTitle={(l) => l.name}
      columns={[
        { header: "Name", render: (l) => <span className="font-medium text-ink-900">{l.name}</span> },
        { header: "Building", render: (l) => l.building || "—" },
        { header: "Floor", render: (l) => l.floor || "—" },
        { header: "Room", render: (l) => l.room || "—" },
      ]}
      FormFields={({ value, onChange }) => (
        <>
          <FieldGroup>
            <Label required>Name</Label>
            <Input required value={value.name ?? ""} onChange={(e) => onChange({ ...value, name: e.target.value })} />
          </FieldGroup>
          <div className="grid grid-cols-3 gap-x-3">
            <FieldGroup>
              <Label>Building</Label>
              <Input value={value.building ?? ""} onChange={(e) => onChange({ ...value, building: e.target.value })} />
            </FieldGroup>
            <FieldGroup>
              <Label>Floor</Label>
              <Input value={value.floor ?? ""} onChange={(e) => onChange({ ...value, floor: e.target.value })} />
            </FieldGroup>
            <FieldGroup>
              <Label>Room</Label>
              <Input value={value.room ?? ""} onChange={(e) => onChange({ ...value, room: e.target.value })} />
            </FieldGroup>
          </div>
          <FieldGroup>
            <Label>Description</Label>
            <Textarea value={value.description ?? ""} onChange={(e) => onChange({ ...value, description: e.target.value })} />
          </FieldGroup>
        </>
      )}
    />
  );
}
