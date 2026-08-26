import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Paginated } from "../lib/api";

/**
 * Thin wrapper around React Query for a standard DRF ModelViewSet resource.
 * Keeps list/create/update/delete consistent across every module
 * (departments, locations, categories, suppliers, assets, assignments, ...).
 */
export function useList<T>(key: string, url: string, params?: Record<string, unknown>) {
  return useQuery({
    queryKey: [key, params],
    queryFn: async () => (await api.get<Paginated<T>>(url, { params: { page_size: 100, ...params } })).data,
  });
}

export function useDetail<T>(key: string, url: string, id?: number | string) {
  return useQuery({
    queryKey: [key, id],
    queryFn: async () => (await api.get<T>(`${url}${id}/`)).data,
    enabled: id !== undefined,
  });
}

export function useCreate<T, P = Partial<T>>(key: string, url: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: P) => (await api.post<T>(url, payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [key] }),
  });
}

export function useUpdate<T, P = Partial<T>>(key: string, url: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number | string; payload: P }) =>
      (await api.patch<T>(`${url}${id}/`, payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [key] }),
  });
}

export function useDelete(key: string, url: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number | string) => api.delete(`${url}${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [key] }),
  });
}
