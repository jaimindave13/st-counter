// Normalized invoice model — the single shape that BOTH the after-sale
// success screen (sourced from the sale draft) and the Sales-register invoice
// detail (sourced from the server) map into, so they render identically via
// the shared components in this folder.

export type InvoiceStatus = 'paid' | 'credit' | 'voided' | 'pending';

export type InvoiceWarranty = {
  months: number;
  expiresOn: string | null;   // YYYY-MM-DD; null when not yet known (offline)
  pending?: boolean;          // true on the after-sale screen before sync
};

export type InvoiceLine = {
  key: string;
  brand: string;
  model: string;
  ah: number;
  qty: number;
  unitPrice: number;
  mrp: number | null;         // per-unit sticker price; null when unknown
  lineTotal: number;
  serials: string[];          // may be empty (unknown / not captured)
  warranty: InvoiceWarranty | null;
};

export type InvoiceParty = {
  kind: 'customer' | 'mechanic' | 'walkin';
  name: string;
  phone: string | null;
};

export type InvoiceView = {
  invoiceNo: string | null;   // null = pending sync (offline)
  saleDate: string | null;    // YYYY-MM-DD
  createdAt: string | null;   // full timestamp, for time-of-day
  status: InvoiceStatus;
  party: InvoiceParty;
  lines: InvoiceLine[];
  mrpTotal: number | null;    // Σ(mrp × qty) when every line's mrp is known
  discount: number;           // savings = max(0, mrpTotal − subtotal)
  subtotal: number;
  exchangeCredit: number;
  total: number;
  payMode: string;            // 'cash' | 'upi' | 'other'
  notes: string | null;
};
