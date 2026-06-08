import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';

export type UpsertInput = {
  id?: string;                   // present = update, absent = create
  brand: string;
  model: string;
  ah: number | null;
  vehicle_type: string | null;
  warranty_months: number;
  buy_price: number;
  mrp: number;                   // sticker price
  sell_price: number;            // actual selling price
  mechanic_price: number | null;
  default_exchange_value: number;
  qty: number;                   // create: initial opening qty. update: target qty (delta inferred)
  current_qty?: number;          // update only — pass current qty so we can compute delta
};

export function useUpsertProduct() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpsertInput): Promise<string> => {
      const productPayload = {
        shop_id: ENV.SHOP_ID,
        brand: input.brand,
        model: input.model,
        ah: input.ah,
        vehicle_type: input.vehicle_type,
        warranty_months: input.warranty_months,
        buy_price: input.buy_price,
        mrp: input.mrp,
        sell_price: input.sell_price,
        mechanic_price: input.mechanic_price,
        default_exchange_value: input.default_exchange_value,
      };

      let productId: string;

      if (input.id) {
        // UPDATE path
        const { data, error } = await supabase
          .from('products')
          .update(productPayload)
          .eq('id', input.id)
          .select('id')
          .single();
        if (error) throw mapError(error);
        productId = data.id;

        const delta = input.qty - (input.current_qty ?? 0);
        if (delta !== 0) {
          const { error: smErr } = await supabase.from('stock_movements').insert({
            shop_id: ENV.SHOP_ID,
            product_id: productId,
            qty_delta: delta,
            reason: delta > 0 ? 'adjustment_in' : 'adjustment_out',
          });
          if (smErr) throw mapError(smErr);
        }
      } else {
        // CREATE path
        const { data, error } = await supabase
          .from('products')
          .insert(productPayload)
          .select('id')
          .single();
        if (error) throw mapError(error);
        productId = data.id;

        if (input.qty > 0) {
          const { error: smErr } = await supabase.from('stock_movements').insert({
            shop_id: ENV.SHOP_ID,
            product_id: productId,
            qty_delta: input.qty,
            reason: 'opening_balance',
          });
          if (smErr) throw mapError(smErr);
        }
      }

      return productId;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inventory_view'] });
      qc.invalidateQueries({ queryKey: ['brands'] });
      qc.invalidateQueries({ queryKey: ['dashboard_today'] });
      qc.invalidateQueries({ queryKey: ['low_stock'] });
    },
  });
}

function mapError(err: { code?: string; message: string }): Error {
  if (err.code === '23505') return new Error('A product with this brand + model already exists.');
  if (err.code === '23514') return new Error('Invalid value — check prices and quantity.');
  return new Error(err.message);
}
