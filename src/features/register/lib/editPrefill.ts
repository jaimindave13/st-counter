import type { SaleDetail } from '../types';
import type { SalePrefill, UIPayMode } from '../../sales/types';
import type { CreditSalePrefillLine } from '../../mechanics/types';

function payModeToUI(mode: string): UIPayMode {
  if (mode === 'cash') return 'cash';
  if (mode === 'upi') return 'upi';
  return 'other';
}

// A voided customer / walk-in sale → a New Sale draft seed. The New Sale screen
// fills available qty / warranty / buyback per line from current inventory.
export function saleToNewSalePrefill(sale: SaleDetail): SalePrefill {
  return {
    saleDate: sale.sale_date,
    customer:
      sale.party.kind === 'customer' && sale.party.id
        ? {
            mode: 'existing',
            existingId: sale.party.id,
            existingLabel: `${sale.party.name}${sale.party.phone ? ` · ${sale.party.phone}` : ''}`,
          }
        : { mode: 'walkin' },
    uiPayMode: payModeToUI(sale.pay_mode),
    exchangeCredit: sale.exchange_credit,
    lines: sale.items.map((it) => ({
      productId: it.product_id,
      brand: it.brand,
      model: it.model,
      ah: it.ah,
      mrp: it.mrp ?? it.unit_price,
      unitPrice: it.unit_price,
      qty: it.qty,
      serials: it.serials,
    })),
  };
}

// A voided mechanic credit sale → Credit Sale screen params.
export function saleToCreditPrefill(sale: SaleDetail): {
  mechanicId: string;
  mechanicName: string;
  prefillLines: CreditSalePrefillLine[];
} {
  return {
    mechanicId: sale.party.id ?? '',
    mechanicName: sale.party.name,
    prefillLines: sale.items.map((it) => ({
      productId: it.product_id,
      brand: it.brand,
      model: it.model,
      ah: it.ah,
      unitPrice: it.unit_price,
      qty: it.qty,
      serials: it.serials,
    })),
  };
}
