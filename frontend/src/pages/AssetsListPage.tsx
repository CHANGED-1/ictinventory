import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { Search, Plus, ChevronRight } from "lucide-react";
import { api, type Paginated } from "../lib/api";
import type { AssetCategory, AssetListItem, Department } from "../types/models";
import { ASSET_STATUS_LABELS } from "../types/models";
import { PageHeader } from "../components/PageHeader";
import { AssetTagChip } from "../components/ui/AssetTagChip";
import { AssetConditionBadge, AssetStatusBadge } from "../components/ui/StatusBadge";
import { Button } from "../components/ui/Button";
import { Select } from "../components/ui/Field";
import { Card } from "../components/ui/Card";
import { useList } from "../hooks/useResource";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

export function AssetsListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [department, setDepartment] = useState("");

  const { data: categories } = useList<AssetCategory>("categories", "/categories/");
  const { data: departments } = useList<Department>("departments", "/departments/");

  const { data, isLoading } = useQuery({
    queryKey: ["assets", { search: debouncedSearch, status, category, department }],
    queryFn: async () =>
      (
        await api.get<Paginated<AssetListItem>>("/assets/", {
          params: {
            search: debouncedSearch || undefined,
            status: status || undefined,
            category: category || undefined,
            department: department || undefined,
            page_size: 50,
          },
        })
      ).data,
  });

  return (
    <div>
      <PageHeader
        eyebrow="Asset register"
        title="All assets"
        subtitle="Search by tag, serial number, name, or assigned user. Filter to narrow the register down."
        actions={
          <Button onClick={() => navigate("/assets/new")}>
            <Plus size={16} /> Register asset
          </Button>
        }
      />

      <div className="px-8 pb-10">
        {/* Filter bar */}
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tag, serial, name, or user…"
              className="w-full rounded-lg border border-line-300 bg-white pl-9 pr-3 py-2.5 text-sm placeholder:text-ink-300 focus:border-brass-500 focus:ring-1 focus:ring-brass-500"
            />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto min-w-[160px]">
            <option value="">All statuses</option>
            {Object.entries(ASSET_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </Select>
          <Select value={category} onChange={(e) => setCategory(e.target.value)} className="w-auto min-w-[160px]">
            <option value="">All categories</option>
            {categories?.results.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <Select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-auto min-w-[160px]">
            <option value="">All departments</option>
            {departments?.results.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </Select>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line-200 text-left text-xs text-ink-500">
                  <th className="px-5 py-3 font-medium">Tag</th>
                  <th className="px-5 py-3 font-medium">Asset</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Condition</th>
                  <th className="px-5 py-3 font-medium">Assigned to</th>
                  <th className="px-5 py-3 font-medium">Department</th>
                  <th className="px-5 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {data?.results.map((asset) => (
                  <tr
                    key={asset.id}
                    onClick={() => navigate(`/assets/${asset.id}`)}
                    className="border-b border-line-200 last:border-0 hover:bg-paper-50 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3"><AssetTagChip tag={asset.asset_tag} size="sm" /></td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink-900">{asset.asset_name}</p>
                      <p className="text-xs text-ink-500">{asset.brand} {asset.model}</p>
                    </td>
                    <td className="px-5 py-3 text-ink-700">{asset.category_name}</td>
                    <td className="px-5 py-3"><AssetStatusBadge status={asset.status} /></td>
                    <td className="px-5 py-3"><AssetConditionBadge condition={asset.condition} /></td>
                    <td className="px-5 py-3 text-ink-700">{asset.current_user_name || "—"}</td>
                    <td className="px-5 py-3 text-ink-700">{asset.department_name || "—"}</td>
                    <td className="px-5 py-3 text-ink-300"><ChevronRight size={16} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {isLoading && <p className="text-center text-sm text-ink-400 py-10">Loading assets…</p>}
          {!isLoading && !data?.results.length && (
            <div className="text-center py-14">
              <p className="text-sm text-ink-500 mb-3">No assets match this search.</p>
              <Link to="/assets/new" className="text-brass-600 text-sm font-medium hover:text-brass-700">
                Register the first one →
              </Link>
            </div>
          )}
        </Card>

        {data && (
          <p className="text-xs text-ink-400 mt-3">
            Showing {data.results.length} of {data.count} assets
          </p>
        )}
      </div>
    </div>
  );
}
