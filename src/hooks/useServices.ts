import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceService } from '@/services/service.service';
import { queryKeys } from '@/lib/query-keys';
import type { CreateServicePayload, UpdateServicePayload } from '@/types';

export const useAllServices = () =>
  useQuery({
    queryKey: queryKeys.services.all,
    queryFn: serviceService.getAll,
    staleTime: 1000 * 60 * 10,
  });

export const useActiveServices = () =>
  useQuery({
    queryKey: queryKeys.services.active(),
    queryFn: serviceService.getActive,
    staleTime: 1000 * 60 * 10,
  });

export const useCreateService = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateServicePayload) => serviceService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.services.all }),
  });
};

export const useUpdateService = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateServicePayload }) =>
      serviceService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.services.all }),
  });
};

export const useToggleServiceActive = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      serviceService.toggleActive(id, is_active),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.services.all }),
  });
};
