import type { Database } from '../../types/database';

export type PayMode = Database['public']['Enums']['payment_mode_kind'];

export type UIPayMode = 'cash' | 'upi' | 'other';

export type CartLine = {
  lineId: string;            // client-only, stable React key
  productId: string;
  brand: string;
  model: string;
  ah: number;
  mrp: number;               // sticker price; discount = mrp - unitPrice
  unitPrice: number;         // actual selling price per unit (editable)
  qty: number;
  serials: string[];         // always length === qty; '' means empty slot
  availableQty: number | null;
  warrantyMonths: number;    // product warranty term, for the invoice display
  defaultExchange: number;   // per-unit buyback value, for the old-battery default
};

export type CustomerMode = 'walkin' | 'existing' | 'new';

export type CustomerDraft = {
  mode: CustomerMode;
  existingId?: string;
  existingLabel?: string;    // e.g. "Rajubhai · +91 98…"
  name?: string;
  phone?: string;
  vehicle?: string;
  vehicleNumber?: string;
};

export type PaymentDraft = {
  uiPayMode: UIPayMode;       // what the user picked
  exchangeCredit: number;
  exchangeTouched?: boolean;  // true once the owner edits the old-battery value
  amountReceived: number | null;
  notes?: string;
};

export type CreateSaleResponse = {
  sale_id: string;
  invoice_no: string;
  subtotal: number;
  exchange_credit: number;
  total: number;
  customer_id: string | null;
};

export type SaleDraft = {
  clientMutationId: string;
  step: 1 | 2 | 3 | 4;
  saleDate: string;                  // YYYY-MM-DD (IST); defaults to today, can be backdated
  lines: CartLine[];
  customer: CustomerDraft;
  payment: PaymentDraft;
  result: CreateSaleResponse | null; // set when the server confirmed the sale
  offline: boolean;                  // true when queued offline (no invoice yet)
};

export type CustomerSearchHit = {
  id: string;
  name: string;
  phone: string;
  vehicle: string | null;
  vehicle_number: string | null;
};

// Seed for "edit sale" (void + recreate). Carries the voided sale's line data;
// the New Sale screen merges each line with current inventory (available qty /
// warranty / buyback) when hydrating the draft. Must stay serializable — it
// travels as a navigation param.
export type SalePrefillLine = {
  productId: string;
  brand: string;
  model: string;
  ah: number;
  mrp: number;
  unitPrice: number;
  qty: number;
  serials: string[];
};

export type SalePrefill = {
  saleDate: string;
  customer: { mode: 'walkin' | 'existing'; existingId?: string; existingLabel?: string };
  uiPayMode: UIPayMode;
  exchangeCredit: number;
  lines: SalePrefillLine[];
};

export function uiToPayMode(ui: UIPayMode): PayMode {
  // Per design decision: 'other' is a catch-all stored as cash.
  if (ui === 'upi') return 'upi';
  return 'cash';
}

// Phone validation lives in lib/phone — re-exported for existing callers.
export { isValidPhone } from '../../lib/phone';
