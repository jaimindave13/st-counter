// Period chips in the Sales register. "month" is calendar-month-to-date.
// "custom" pairs with a CustomRange picked via the date sheet.
export type Period = 'today' | 'yesterday' | '7d' | '30d' | 'month' | 'custom';

export type CustomRange = { from: string; to: string }; // YYYY-MM-DD inclusive

// 'paid' covers cash/upi/other walk-in & customer sales. 'credit' covers
// mechanic credit sales — the mechanic still owes the shop. We deliberately
// do not model 'partial' here; partial payments aren't tracked in v1.
export type SettleStatus = 'paid' | 'credit';

export type SaleLogParty = {
  kind: 'customer' | 'mechanic' | 'walkin';
  id: string | null;
  name: string;
};

export type SaleLogItem = {
  brand: string;
  model: string;
  qty: number;
};

// One row in the register list — light shape, enough to render the card.
export type SaleLogEntry = {
  id: string;
  invoice_no: string;
  sale_date: string;    // YYYY-MM-DD (IST)
  created_at: string;   // full timestamp, for time-of-day display
  total: number;
  pay_mode: string;     // 'cash' | 'upi' | 'other'
  status: SettleStatus;
  party: SaleLogParty;
  items: SaleLogItem[];
};

// Full sale detail — fetched on tap.
export type SaleDetailItem = {
  id: string;
  product_id: string;
  brand: string;
  model: string;
  ah: number;
  qty: number;
  unit_price: number;
  line_total: number;
  mrp: number | null;        // mrp_snapshot at sale time; null on migrated rows
  serials: string[];         // actual battery serials for this line
  warranty: { months: number; expiresOn: string | null } | null;
};

export type SaleDetail = {
  id: string;
  invoice_no: string;
  sale_date: string;
  created_at: string;
  subtotal: number;
  exchange_credit: number;
  total: number;
  pay_mode: string;
  status: SettleStatus;
  voided: boolean;          // DB lifecycle status === 'voided'
  party: SaleLogParty & { phone: string | null };
  items: SaleDetailItem[];
  notes: string | null;
};
