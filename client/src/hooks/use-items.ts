import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertTargetItem, type UpdateTargetItem } from "@shared/routes";

// GET /api/items
export function useTargetItems() {
  return useQuery({
    queryKey: [api.items.list.path],
    queryFn: async () => {
      const res = await fetch(api.items.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch target items");
      return api.items.list.responses[200].parse(await res.json());
    },
  });
}

// POST /api/items
export function useCreateTargetItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertTargetItem) => {
      const res = await fetch(api.items.create.path, {
        method: api.items.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.items.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create target item");
      }
      return api.items.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.items.list.path] }),
  });
}

// PATCH /api/items/:id
export function useUpdateTargetItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdateTargetItem) => {
      const url = buildUrl(api.items.update.path, { id });
      const res = await fetch(url, {
        method: api.items.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.items.update.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        if (res.status === 404) throw new Error("Item not found");
        throw new Error("Failed to update target item");
      }
      return api.items.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.items.list.path] }),
  });
}

// DELETE /api/items/:id
export function useDeleteTargetItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.items.delete.path, { id });
      const res = await fetch(url, {
        method: api.items.delete.method,
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 404) throw new Error("Item not found");
        throw new Error("Failed to delete target item");
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.items.list.path] }),
  });
}
