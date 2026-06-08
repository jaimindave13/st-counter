// Row from the `customer_stats` view — per-customer aggregations.
export type CustomerStats = {
  customer_id: string;
  shop_id: string;
  name: string;
  phone: string;
  vehicle: string | null;
  vehicle_number: string | null;
  notes: string | null;
  total_spent: number;
  visits: number;
  last_visit: string | null;
  first_visit: string | null;
};

// One entry in a customer's purchase timeline.
export type CustomerPurchase = {
  id: string;
  invoice_no: string;
  sale_date: string;          // YYYY-MM-DD
  total: number;
  pay_mode: string;           // raw enum value: 'cash' | 'upi' | 'other'
  items: { brand: string; model: string; qty: number }[];
};

// Used by the edit sheet.
export type CustomerFormValues = {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  vehicle_number: string;
  notes: string;
};
