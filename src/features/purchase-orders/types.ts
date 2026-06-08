export type POStatus = 'pending' | 'in_transit' | 'received' | 'cancelled';

// A row in the PO list — header + supplier name + line-item count.
export type POListItem = {
  id: string;
  po_no: string;
  supplier_id: string;
  supplier_name: string;
  status: POStatus;
  order_date: string;       // YYYY-MM-DD
  total: number;
  item_count: number;
};

// One line of a purchase order.
export type POItem = {
  id: string;
  product_id: string;
  product_name: string;
  qty: number;
  unit_cost: number;
  line_total: number;
};

// Full PO for the detail screen.
export type PODetail = {
  id: string;
  po_no: string;
  supplier_id: string;
  supplier_name: string;
  supplier_phone: string | null;
  status: POStatus;
  order_date: string;
  expected_date: string | null;
  received_at: string | null;
  total: number;
  notes: string | null;
  items: POItem[];
};

// A draft line while raising a PO (client-only, before place_po).
export type PODraftLine = {
  lineId: string;          // client stable key
  productId: string;
  productName: string;     // "Brand Model" snapshot
  brand: string;
  qty: number;
  unitCost: number;
};
