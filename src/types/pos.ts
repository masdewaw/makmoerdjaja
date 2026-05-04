import type { Booking } from './index';

export type ItemType = 'service' | 'part_bengkel' | 'part_customer' | 'fnb';
export type PaymentMethod = 'cash' | 'qris';
export type InvoiceStatus = 'draft' | 'paid' | 'cancelled';
export type StockLogType = 'in' | 'out';

export interface SparePart {
  id: string;
  name: string;
  brand?: string;
  unit: string;
  sell_price: number;
  buy_price: number;
  stock: number;
  min_stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StockLog {
  id: string;
  spare_part_id: string;
  spare_part?: SparePart;
  type: StockLogType;
  quantity: number;
  note?: string;
  invoice_id?: string;
  created_by?: string;
  created_at: string;
}

export interface FnbItem {
  id: string;
  name: string;
  category: 'makanan' | 'minuman' | 'snack';
  sell_price: number;
  stock: number;
  min_stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  item_type: ItemType;
  service_id?: string;
  spare_part_id?: string;
  fnb_item_id?: string;
  item_name: string;
  item_note?: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  created_at: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  booking_id?: string;
  booking?: Booking;
  customer_name: string;
  customer_phone?: string;
  subtotal: number;
  discount: number;
  total: number;
  payment_method: PaymentMethod;
  amount_paid: number;
  change_amount: number;
  status: InvoiceStatus;
  notes?: string;
  items?: InvoiceItem[];
  created_by?: string;
  paid_at?: string;
  created_at: string;
  updated_at: string;
}

// Cart state (local, belum disimpan ke DB)
export interface CartItem {
  tempId: string;             // uuid lokal untuk key React
  item_type: ItemType;
  service_id?: string;
  spare_part_id?: string;
  fnb_item_id?: string;
  item_name: string;
  item_note?: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}
