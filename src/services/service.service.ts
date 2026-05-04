import { supabase } from '@/lib/supabase';
import type { Service, CreateServicePayload, UpdateServicePayload } from '@/types';

export const serviceService = {
  getAll: async (): Promise<Service[]> => {
    const { data, error } = await supabase.from('services').select('*').order('name');
    if (error) throw error;
    return data;
  },

  getActive: async (): Promise<Service[]> => {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('name');
    if (error) throw error;
    return data;
  },

  create: async (payload: CreateServicePayload): Promise<void> => {
    const { error } = await supabase.from('services').insert(payload);
    if (error) throw error;
  },

  update: async (id: string, payload: UpdateServicePayload): Promise<void> => {
    const { error } = await supabase
      .from('services')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },

  toggleActive: async (id: string, is_active: boolean): Promise<void> => {
    const { error } = await supabase.from('services').update({ is_active }).eq('id', id);
    if (error) throw error;
  },
};
