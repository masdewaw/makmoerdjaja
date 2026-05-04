import { supabase } from '@/lib/supabase';
import { format } from 'date-fns';
import type { Invoice, CartItem } from '@/types/pos';

export const posService = {
  generateInvoiceNumber: async (): Promise<string> => {
    const today = format(new Date(), 'yyyyMMdd');
    const prefix = `INV-${today}-`;

    const { count } = await supabase
      .from('invoices')
      .select('*', { count: 'exact', head: true })
      .like('invoice_number', `${prefix}%`);

    const seq = String((count ?? 0) + 1).padStart(3, '0');
    return `${prefix}${seq}`;
  },

  getAllInvoices: async (): Promise<Invoice[]> => {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        booking:bookings(*),
        items:invoice_items(*)
      `)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  getInvoiceById: async (id: string): Promise<Invoice> => {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        booking:bookings(
          *,
          service:services(*),
          mechanic:users!bookings_mechanic_id_fkey(*)
        ),
        items:invoice_items(*)
      `)
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  createInvoice: async (
    invoice: Omit<Invoice, 'id' | 'created_at' | 'updated_at' | 'items'>,
    cartItems: CartItem[]
  ): Promise<string> => {
    // 1. Insert invoice
    const { data: invData, error: invError } = await supabase
      .from('invoices')
      .insert(invoice)
      .select()
      .single();
    if (invError) throw invError;

    // 2. Insert invoice items
    const itemsToInsert = cartItems.map(item => ({
      invoice_id: invData.id,
      item_type: item.item_type,
      service_id: item.service_id,
      spare_part_id: item.spare_part_id,
      fnb_item_id: item.fnb_item_id,
      item_name: item.item_name,
      item_note: item.item_note,
      unit_price: item.unit_price,
      quantity: item.quantity,
      subtotal: item.subtotal
    }));

    const { error: itemsError } = await supabase
      .from('invoice_items')
      .insert(itemsToInsert);
    if (itemsError) throw itemsError;

    // 3. If paid, process stock
    if (invoice.status === 'paid') {
      await posService.processStockOut(invData.id);
    }

    return invData.id;
  },

  updateInvoiceStatus: async (id: string, status: 'paid' | 'cancelled'): Promise<void> => {
    const { data: inv, error: getError } = await supabase
      .from('invoices')
      .select('status')
      .eq('id', id)
      .single();
    if (getError) throw getError;

    if (inv.status === status) return;

    const { error } = await supabase
      .from('invoices')
      .update({ 
        status, 
        paid_at: status === 'paid' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString() 
      })
      .eq('id', id);
    if (error) throw error;

    if (status === 'paid') {
      await posService.processStockOut(id);
    } else if (status === 'cancelled' && inv.status === 'paid') {
      await posService.processStockIn(id);
    }
  },

  processStockOut: async (invoiceId: string) => {
    const { data: items, error } = await supabase
      .from('invoice_items')
      .select('*')
      .eq('invoice_id', invoiceId);
    if (error) throw error;

    for (const item of items) {
      if (item.item_type === 'part_bengkel' && item.spare_part_id) {
        await supabase.rpc('decrement_stock', {
          part_id: item.spare_part_id,
          qty: item.quantity
        });
        await supabase.from('stock_logs').insert({
          spare_part_id: item.spare_part_id,
          type: 'out',
          quantity: item.quantity,
          note: `Terjual - Invoice #${invoiceId}`,
          invoice_id: invoiceId
        });
      }
      if (item.item_type === 'fnb' && item.fnb_item_id) {
        await supabase.rpc('decrement_fnb_stock', {
          fnb_id: item.fnb_item_id,
          qty: item.quantity
        });
      }
    }
  },

  processStockIn: async (invoiceId: string) => {
    const { data: items, error } = await supabase
      .from('invoice_items')
      .select('*')
      .eq('invoice_id', invoiceId);
    if (error) throw error;

    for (const item of items) {
      if (item.item_type === 'part_bengkel' && item.spare_part_id) {
        await supabase.rpc('increment_stock', {
          part_id: item.spare_part_id,
          qty: item.quantity
        });
        await supabase.from('stock_logs').insert({
          spare_part_id: item.spare_part_id,
          type: 'in',
          quantity: item.quantity,
          note: `Pembatalan - Invoice #${invoiceId}`,
          invoice_id: invoiceId
        });
      }
      if (item.item_type === 'fnb' && item.fnb_item_id) {
        await supabase.rpc('increment_fnb_stock', {
          fnb_id: item.fnb_item_id,
          qty: item.quantity
        });
      }
    }
  },

  getInvoiceByBookingId: async (bookingId: string): Promise<Invoice | null> => {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        booking:bookings(
          *,
          service:services(*),
          mechanic:users!bookings_mechanic_id_fkey(*)
        ),
        items:invoice_items(*)
      `)
      .eq('booking_id', bookingId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }
};
