// Row from the `supplier_balances` view — per-supplier balance.
//   balance > 0  → WE OWE the supplier
//   balance < 0  → CREDIT (they owe us / we overpaid)
export type SupplierBalance = {
  shop_id: string;
  supplier_id: string;
  name: string;
  phone: string;
  city: string | null;
  terms: string | null;
  total_billed: number;
  total_paid: number;
  balance: number;
  bill_count: number;
  last_activity_at: string | null;
  last_bill_date: string | null;
};

// A raw supplier_bills row — carried on bill ledger entries so the owner
// can edit/delete one from the timeline.
export type SupplierBill = {
  id: string;
  supplier_id: string;
  bill_no: string | null;
  amount: number;
  bill_date: string;       // YYYY-MM-DD
  notes: string | null;
  po_id: string | null;    // set when auto-created by receiving a PO (not hand-editable)
};

// One row in the supplier's transaction timeline.
export type SupplierLedgerEntry = {
  id: string;
  kind: 'bill' | 'payment';
  date: string;            // YYYY-MM-DD (bill_date / payment_date)
  amount: number;          // bill: +, payment: − (effect on what we owe)
  ref: string | null;      // bill_no or receipt_no
  runningBalance: number;  // balance owed after this entry
  bill?: SupplierBill;     // present when kind === 'bill'
};

export type SupplierFormValues = {
  id?: string;             // present = edit
  name: string;
  phone: string;
  city: string;
  terms: string;
};

// Add or edit a supplier bill (what we owe for a purchase).
export type SupplierBillInput = {
  id?: string;             // present = edit
  supplierId: string;
  amount: number;
  billNo?: string;
  billDate: string;        // YYYY-MM-DD
  notes?: string;
};
