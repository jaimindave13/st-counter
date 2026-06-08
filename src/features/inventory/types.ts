import type { Database } from '../../types/database';

export type InventoryItem = Database['public']['Views']['inventory_view']['Row'];
export type ProductRow   = Database['public']['Tables']['products']['Row'];
export type StockStatus  = 'in' | 'low' | 'out';

export type ProductFormValues = {
  id?: string;
  brand: string;
  model: string;
  ah: string;                       // string in form, parsed before write
  vehicle_type: string;
  warranty_months: string;
  buy_price: string;
  mrp: string;                      // NEW — sticker price
  sell_price: string;               // actual selling price; sell_price <= mrp
  mechanic_price: string;
  default_exchange_value: string;
  qty: string;                      // initial qty (create) OR new qty (edit)
};
