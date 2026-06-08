import type { SaleDetail } from '../types';
import type { InvoiceView } from '../../invoice/types';
import { mrpTotalOf } from '../../invoice/warranty';

// Map a server-fetched SaleDetail into the normalized InvoiceView the shared
// invoice components render. The after-sale screen has its own mapper from the
// draft store — both converge on the same shape.
export function saleDetailToInvoice(sale: SaleDetail): InvoiceView {
  const lines = sale.items.map((it) => ({
    key: it.id,
    brand: it.brand,
    model: it.model,
    ah: it.ah,
    qty: it.qty,
    unitPrice: it.unit_price,
    mrp: it.mrp,
    lineTotal: it.line_total,
    serials: it.serials,
    warranty: it.warranty
      ? { months: it.warranty.months, expiresOn: it.warranty.expiresOn }
      : null,
  }));
  const mrpTotal = mrpTotalOf(lines);
  const discount = mrpTotal != null ? Math.max(0, mrpTotal - sale.subtotal) : 0;

  return {
    invoiceNo: sale.invoice_no,
    saleDate: sale.sale_date,
    createdAt: sale.created_at,
    status: sale.voided ? 'voided' : sale.status,
    party: { kind: sale.party.kind, name: sale.party.name, phone: sale.party.phone },
    lines,
    mrpTotal,
    discount,
    subtotal: sale.subtotal,
    exchangeCredit: sale.exchange_credit,
    total: sale.total,
    payMode: sale.pay_mode,
    notes: sale.notes,
  };
}
