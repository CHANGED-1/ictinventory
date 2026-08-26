import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { PageHeader } from "../components/PageHeader";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { ErrorText, FieldGroup, Input, Label, Select, Textarea } from "../components/ui/Field";
import type { AssetCategory, AssetCondition, AssetDetail, Department, Location, Supplier } from "../types/models";
import { ASSET_CONDITION_LABELS } from "../types/models";
import { useList } from "../hooks/useResource";

const schema = z.object({
  asset_name: z.string().min(2, "Required"),
  category: z.string().min(1, "Select a category"),
  brand: z.string().optional(),
  model: z.string().optional(),
  serial_number: z.string().optional(),
  manufacturer: z.string().optional(),
  description: z.string().optional(),
  condition: z.string(),
  purchase_date: z.string().optional(),
  purchase_cost: z.string().optional(),
  supplier: z.string().optional(),
  warranty_start: z.string().optional(),
  warranty_end: z.string().optional(),
  location: z.string().optional(),
  department: z.string().optional(),
  operating_system: z.string().optional(),
  ip_address: z.string().optional(),
  mac_address: z.string().optional(),
  hostname: z.string().optional(),
  remarks: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function AssetFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: categories } = useList<AssetCategory>("categories", "/categories/");
  const { data: departments } = useList<Department>("departments", "/departments/");
  const { data: locations } = useList<Location>("locations", "/locations/");
  const { data: suppliers } = useList<Supplier>("suppliers", "/suppliers/");

  const { data: existing } = useQuery({
    queryKey: ["asset", id],
    queryFn: async () => (await api.get<AssetDetail>(`/assets/${id}/`)).data,
    enabled: isEdit,
  });

  const {
    register, handleSubmit, formState: { errors, isSubmitting }, reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: existing
      ? {
          asset_name: existing.asset_name,
          category: String(existing.category),
          brand: existing.brand,
          model: existing.model,
          serial_number: existing.serial_number ?? "",
          manufacturer: existing.manufacturer,
          description: existing.description,
          condition: existing.condition,
          purchase_date: existing.purchase_date ?? "",
          purchase_cost: existing.purchase_cost ?? "",
          supplier: existing.supplier ? String(existing.supplier) : "",
          warranty_start: existing.warranty_start ?? "",
          warranty_end: existing.warranty_end ?? "",
          location: existing.location ? String(existing.location) : "",
          department: existing.department ? String(existing.department) : "",
          operating_system: existing.operating_system,
          ip_address: existing.ip_address ?? "",
          mac_address: existing.mac_address,
          hostname: existing.hostname,
          remarks: existing.remarks,
        }
      : undefined,
  });

  async function onSubmit(values: FormValues) {
    const payload: Record<string, unknown> = { ...values, category: Number(values.category) };
    // Coerce empty-string optional FKs to null, and numeric ones to numbers.
    for (const key of ["supplier", "location", "department"] as const) {
      payload[key] = values[key] ? Number(values[key]) : null;
    }
    for (const key of ["purchase_date", "warranty_start", "warranty_end", "ip_address"] as const) {
      if (payload[key] === "") payload[key] = null;
    }

    if (isEdit) {
      await api.patch(`/assets/${id}/`, payload);
      qc.invalidateQueries({ queryKey: ["asset", id] });
    } else {
      const res = await api.post<AssetDetail>("/assets/", payload);
      qc.invalidateQueries({ queryKey: ["assets"] });
      navigate(`/assets/${res.data.id}`);
      return;
    }
    qc.invalidateQueries({ queryKey: ["assets"] });
    navigate(`/assets/${id}`);
  }

  return (
    <div>
      <PageHeader
        eyebrow={isEdit ? existing?.asset_tag : "New record"}
        title={isEdit ? "Edit asset" : "Register a new asset"}
        subtitle={
          isEdit
            ? "Update this asset's details. Status and location changes are tracked separately via Assignments and Transfers."
            : "The asset tag is generated automatically once you save, following the ICT-<CATEGORY>-###### convention."
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="px-8 pb-12 max-w-3xl">
        <Card className="p-6 mb-5">
          <h2 className="font-display font-semibold text-sm text-ink-900 mb-4">Identification</h2>
          <div className="grid sm:grid-cols-2 gap-x-4">
            <FieldGroup>
              <Label required>Asset name</Label>
              <Input {...register("asset_name")} placeholder="e.g. Dell Latitude 5420" />
              <ErrorText>{errors.asset_name?.message}</ErrorText>
            </FieldGroup>
            <FieldGroup>
              <Label required>Category</Label>
              <Select {...register("category")}>
                <option value="">Select category</option>
                {categories?.results.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
              <ErrorText>{errors.category?.message}</ErrorText>
            </FieldGroup>
            <FieldGroup>
              <Label>Brand</Label>
              <Input {...register("brand")} placeholder="e.g. Dell" />
            </FieldGroup>
            <FieldGroup>
              <Label>Model</Label>
              <Input {...register("model")} placeholder="e.g. Latitude 5420" />
            </FieldGroup>
            <FieldGroup>
              <Label>Serial number</Label>
              <Input {...register("serial_number")} placeholder="Manufacturer serial no." />
            </FieldGroup>
            <FieldGroup>
              <Label>Manufacturer</Label>
              <Input {...register("manufacturer")} />
            </FieldGroup>
            <FieldGroup>
              <Label>Condition</Label>
              <Select {...register("condition")}>
                {Object.entries(ASSET_CONDITION_LABELS).map(([k, v]) => (
                  <option key={k} value={k as AssetCondition}>{v}</option>
                ))}
              </Select>
            </FieldGroup>
          </div>
          <FieldGroup>
            <Label>Description</Label>
            <Textarea {...register("description")} placeholder="Free-text notes about this asset" />
          </FieldGroup>
        </Card>

        <Card className="p-6 mb-5">
          <h2 className="font-display font-semibold text-sm text-ink-900 mb-4">Financial &amp; warranty</h2>
          <div className="grid sm:grid-cols-2 gap-x-4">
            <FieldGroup>
              <Label>Purchase date</Label>
              <Input type="date" {...register("purchase_date")} />
            </FieldGroup>
            <FieldGroup>
              <Label>Purchase cost</Label>
              <Input type="number" step="0.01" {...register("purchase_cost")} placeholder="0.00" />
            </FieldGroup>
            <FieldGroup>
              <Label>Supplier</Label>
              <Select {...register("supplier")}>
                <option value="">— None —</option>
                {suppliers?.results.map((s) => (
                  <option key={s.id} value={s.id}>{s.company_name}</option>
                ))}
              </Select>
            </FieldGroup>
            <div />
            <FieldGroup>
              <Label>Warranty start</Label>
              <Input type="date" {...register("warranty_start")} />
            </FieldGroup>
            <FieldGroup>
              <Label>Warranty end</Label>
              <Input type="date" {...register("warranty_end")} />
            </FieldGroup>
          </div>
        </Card>

        <Card className="p-6 mb-5">
          <h2 className="font-display font-semibold text-sm text-ink-900 mb-4">Placement</h2>
          <div className="grid sm:grid-cols-2 gap-x-4">
            <FieldGroup>
              <Label>Location</Label>
              <Select {...register("location")}>
                <option value="">— Unset —</option>
                {locations?.results.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </Select>
            </FieldGroup>
            <FieldGroup>
              <Label>Department</Label>
              <Select {...register("department")}>
                <option value="">— Unset —</option>
                {departments?.results.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </Select>
            </FieldGroup>
          </div>
          <p className="text-xs text-ink-400 -mt-2">
            To assign this asset to a specific user, save it first, then use the Assign action on its detail page —
            that creates a tracked assignment record instead of silently overwriting the holder.
          </p>
        </Card>

        <Card className="p-6 mb-6">
          <h2 className="font-display font-semibold text-sm text-ink-900 mb-4">Network (if applicable)</h2>
          <div className="grid sm:grid-cols-2 gap-x-4">
            <FieldGroup><Label>Operating system</Label><Input {...register("operating_system")} /></FieldGroup>
            <FieldGroup><Label>Hostname</Label><Input {...register("hostname")} /></FieldGroup>
            <FieldGroup><Label>IP address</Label><Input {...register("ip_address")} /></FieldGroup>
            <FieldGroup><Label>MAC address</Label><Input {...register("mac_address")} /></FieldGroup>
          </div>
          <FieldGroup>
            <Label>Remarks</Label>
            <Textarea {...register("remarks")} />
          </FieldGroup>
        </Card>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : isEdit ? "Save changes" : "Register asset"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => reset()}>
            Reset
          </Button>
        </div>
      </form>
    </div>
  );
}
