import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fnbService } from '@/services/fnb.service';
import type { FnbItem } from '@/types/pos';

const FNB_KEYS = {
  all: ['fnb'] as const,
  list: () => [...FNB_KEYS.all, 'list'] as const,
  detail: (id: string) => [...FNB_KEYS.all, 'detail', id] as const,
};

export const useFnbItems = () =>
  useQuery({
    queryKey: FNB_KEYS.list(),
    queryFn: fnbService.getAll,
  });

export const useFnbItem = (id: string) =>
  useQuery({
    queryKey: FNB_KEYS.detail(id),
    queryFn: () => fnbService.getById(id),
    enabled: !!id,
  });

export const useCreateFnbItem = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Omit<FnbItem, 'id' | 'created_at' | 'updated_at'>) => fnbService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: FNB_KEYS.all }),
  });
};

export const useUpdateFnbItem = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<FnbItem> }) => fnbService.update(id, payload),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: FNB_KEYS.all });
      qc.invalidateQueries({ queryKey: FNB_KEYS.detail(variables.id) });
    },
  });
};

export const useDeleteFnbItem = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => fnbService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: FNB_KEYS.all }),
  });
};
