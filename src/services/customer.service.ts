import { supabase } from '@/lib/supabase';
import type { User } from '@/types';

export const customerService = {
  getAll: async (): Promise<User[]> => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'customer')
      .order('full_name');
    if (error) throw error;
    return data;
  },

  getById: async (id: string): Promise<User> => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  searchByPhone: async (phone: string): Promise<User[]> => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'customer')
      .ilike('phone', `%${phone}%`)
      .limit(5);
    if (error) throw error;
    return data;
  },
};
