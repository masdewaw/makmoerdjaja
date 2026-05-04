import { supabase } from '@/lib/supabase';
import type { User, CreateMechanicPayload } from '@/types';

export const mechanicService = {
  getAll: async (): Promise<User[]> => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'mechanic')
      .order('full_name');
    if (error) throw error;
    return data;
  },

  create: async (payload: CreateMechanicPayload): Promise<void> => {
    const { error } = await supabase.functions.invoke('create-mechanic', {
      body: payload,
    });
    if (error) throw error;
  },

  update: async (id: string, payload: Partial<User>): Promise<void> => {
    const { error } = await supabase.from('users').update(payload).eq('id', id);
    if (error) throw error;
  },
};
