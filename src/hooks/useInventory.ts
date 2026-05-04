import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryService } from '@/services/inventory.service';
import type { SparePart } from '@/types/pos';

const INVENTORY_KEYS = {
  all: ['inventory'] as const,
  list: () => [...INVENTORY_KEYS.all, 'list'] as const,
  detail: (id: string) => [...INVENTORY_KEYS.all, 'detail', id] as const,
  logs: (id: string) => [...INVENTORY_KEYS.all, 'logs', id] as const,
};

export const useInventory = () =>
  useQuery({
    queryKey: INVENTORY_KEYS.list(),
    queryFn: inventoryService.getAll,
  });

export const useSparePart = (id: string) =>
  useQuery({
    queryKey: INVENTORY_KEYS.detail(id),
    queryFn: () => inventoryService.getById(id),
    enabled: !!id,
  });

export const useSparePartLogs = (id: string) =>
  useQuery({
    queryKey: INVENTORY_KEYS.logs(id),
    queryFn: () => inventoryService.getStockLogs(id),
    enabled: !!id,
  });

export const useCreateSparePart = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Omit<SparePart, 'id' | 'created_at' | 'updated_at'>) => inventoryService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: INVENTORY_KEYS.all }),
  });
};

export const useUpdateSparePart = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<SparePart> }) => inventoryService.update(id, payload),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.all });
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.detail(variables.id) });
    },
  });
};

export const useAddStock = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, quantity, note }: { id: string; quantity: number; note: string }) => inventoryService.addStock(id, quantity, note),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.all });
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.detail(variables.id) });
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.logs(variables.id) });
    },
  });
};
