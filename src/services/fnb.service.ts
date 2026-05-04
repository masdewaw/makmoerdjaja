import { supabase } from '@/lib/supabase';
import type { FnbItem } from '@/types/pos';

export const fnbService = {
  getAll: async (): Promise<FnbItem[]> => {
    const { data, error } = await supabase
      .from('fnb_items')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw error;
    return data;
  },

  getById: async (id: string): Promise<FnbItem> => {
    const { data, error } = await supabase
      .from('fnb_items')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  create: async (payload: Omit<FnbItem, 'id' | 'created_at' | 'updated_at'>): Promise<void> => {
    const { error } = await supabase.from('fnb_items').insert(payload);
    if (error) throw error;
  },

  update: async (id: string, payload: Partial<FnbItem>): Promise<void> => {
    const { error } = await supabase
      .from('fnb_items')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },

  delete: async (id: string): Promise<void> => {
    const { error } = await supabase.from('fnb_items').delete().eq('id', id);
    if (error) throw error;
  }
};
