// Row from the `mechanic_balances` view — per-mechanic dues.
export type MechanicBalance = {
  shop_id: string;
  mechanic_id: string;
  name: string;
  shop_name: string | null;
  phone: string;
  total_credit: number;
  total_paid: number;
  total_adjustments: number;
  balance: number;
  sale_count: number;
  last_activity_at: string | null;
};

// One row in the mechanic's transaction timeline.
export type LedgerEntry = {
  id: string;
  kind: 'credit_sale' | 'payment' | 'adjustment';
  date: string;            // YYYY-MM-DD (sale_date / payment_date / adjust_date)
  amount: number;          // +increases dues (sale/charge), −decreases (payment/write-off)
  ref: string | null;      // invoice_no or receipt_no
  runningBalance: number;  // balance owed after this entry
  adjustmentLabel?: string; // reason label, for adjustment rows
};

export type MechanicFormValues = {
  id?: string;             // present = edit
  name: string;
  phone: string;
  shop_name: string;
};

// Seed line for "edit sale" of a mechanic credit sale (void + recreate). The
// Credit Sale screen merges each with current inventory for available qty.
export type CreditSalePrefillLine = {
  productId: string;
  brand: string;
  model: string;
  ah: number;
  unitPrice: number;
  qty: number;
  serials: string[];
};

// One battery line in a mechanic credit sale.
export type CreditLine = {
  lineId: string;          // client-only stable key
  productId: string;
  brand: string;
  model: string;
  ah: number;
  unitPrice: number;       // defaults to the product's mechanic_price
  qty: number;
  serials: string[];       // always length === qty; '' = empty slot
  availableQty: number | null;
};
