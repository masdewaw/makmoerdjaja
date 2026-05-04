import { supabase } from '@/lib/supabase';
import type { SparePart, StockLog } from '@/types/pos';

export const inventoryService = {
  getAll: async (): Promise<SparePart[]> => {
    const { data, error } = await supabase
      .from('spare_parts')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw error;
    return data;
  },

  getById: async (id: string): Promise<SparePart> => {
    const { data, error } = await supabase
      .from('spare_parts')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  getStockLogs: async (partId: string): Promise<StockLog[]> => {
    const { data, error } = await supabase
      .from('stock_logs')
      .select('*')
      .eq('spare_part_id', partId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  create: async (payload: Omit<SparePart, 'id' | 'created_at' | 'updated_at'>): Promise<void> => {
    const { data, error } = await supabase
      .from('spare_parts')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;

    // Log initial stock
    if (payload.stock > 0) {
      await supabase.from('stock_logs').insert({
        spare_part_id: data.id,
        type: 'in',
        quantity: payload.stock,
        note: 'Stok awal'
      });
    }
  },

  update: async (id: string, payload: Partial<SparePart>): Promise<void> => {
    const { error } = await supabase
      .from('spare_parts')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },

  addStock: async (id: string, quantity: number, note: string): Promise<void> => {
    // Increment stock
    const { error: rpcError } = await supabase.rpc('increment_stock', {
      part_id: id,
      qty: quantity
    });
    if (rpcError) throw rpcError;

    // Log stock
    const { error: logError } = await supabase.from('stock_logs').insert({
      spare_part_id: id,
      type: 'in',
      quantity,
      note
    });
    if (logError) throw logError;
  }
};
