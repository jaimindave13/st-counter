// Aggregated sale row from the last-60-days fetch. Includes enough to
// compute revenue, profit, order counts, top SKUs, and payment-mode mix.
export type ReportsSale = {
  id: string;
  sale_date: string;       // YYYY-MM-DD
  total: number;
  subtotal: number;
  pay_mode: string;        // 'cash' | 'upi' | 'other'
  mechanic_id: string | null;
  items: {
    product_id: string;
    brand: string;
    model: string;
    qty: number;
    line_total: number;
    purchase_cost: number; // qty × purchase_price_snapshot
  }[];
};

// Lightweight row for the 6-month trend — only needs date + total.
export type MonthlySale = { sale_date: string; total: number };

export type KPI = {
  revenue: number;
  profit: number;
  orders: number;
  avgTicket: number;
};

export type DayBar = {
  date: string;
  label: string;
  revenue: number;
  orders: number;
  profit: number;
};
export type MonthlyPoint = {
  month: string;       // YYYY-MM
  label: string;
  revenue: number;
  orders: number;
};

export type TopSku = {
  product_id: string;
  brand: string;
  model: string;
  revenue: number;
  qty: number;
};

// Order matters — drives the segment-bar render order.
export const PAY_KINDS = ['cash', 'upi', 'other', 'credit'] as const;
export type PayKind = (typeof PAY_KINDS)[number];

export type PayBreakdown = {
  kind: PayKind;
  label: string;
  amount: number;
  percent: number;
};

// One brand's share of revenue for the brand-mix bar.
export type BrandSlice = {
  brand: string;
  revenue: number;
  percent: number;
};
