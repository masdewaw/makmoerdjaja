import { useQuery } from '@tanstack/react-query';
import { customerService } from '@/services/customer.service';
import { queryKeys } from '@/lib/query-keys';

export const useAllCustomers = () =>
  useQuery({
    queryKey: queryKeys.customers.all,
    queryFn: customerService.getAll,
  });

export const useCustomer = (id: string) =>
  useQuery({
    queryKey: queryKeys.customers.detail(id),
    queryFn: () => customerService.getById(id),
    enabled: !!id,
  });
