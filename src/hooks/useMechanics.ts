import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mechanicService } from '@/services/mechanic.service';
import { queryKeys } from '@/lib/query-keys';
import type { User, CreateMechanicPayload } from '@/types';

export const useAllMechanics = () =>
  useQuery({
    queryKey: queryKeys.mechanics.all,
    queryFn: mechanicService.getAll,
    staleTime: 1000 * 60 * 5,
  });

export const useCreateMechanic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMechanicPayload) => mechanicService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.mechanics.all }),
  });
};

export const useUpdateMechanic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<User> }) =>
      mechanicService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.mechanics.all }),
  });
};
