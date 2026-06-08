import type { Database } from '../../types/database';

type WarrantyStatus = Database['public']['Enums']['warranty_status_kind'];
type SerialStatus = Database['public']['Enums']['serial_status_kind'];

export type WarrantyLookupRaw = {
  id: string;
  serial: string;
  status: SerialStatus;
  current_sale_id: string | null;
  products: {
    id: string;
    brand: string;
    model: string;
    ah: number;
    vehicle_type: string | null;
    warranty_months: number;
  } | null;
  warranties: Array<{
    id: string;
    sold_on: string;
    expires_on: string;
    warranty_months: number;
    status: WarrantyStatus;
    customers: {
      id: string;
      name: string;
      phone: string;
      vehicle: string | null;
      vehicle_number: string | null;
    } | null;
    sales: {
      id: string;
      invoice_no: string;
    } | null;
  }>;
};

export type WarrantyReason = Database['public']['Enums']['warranty_reason_kind'];

// One replacement event in a warranty's history.
export type WarrantyClaim = {
  id: string;
  claimedOn: string;
  reason: WarrantyReason;
  reasonNote: string | null;
  failedSerial: string | null;
  replacementSerial: string | null;
};

export type WarrantyView =
  | { kind: 'not_found'; serial: string }
  | { kind: 'in_stock'; serial: string; product: NonNullable<WarrantyLookupRaw['products']> }
  | {
      kind: 'active' | 'expired' | 'claimed' | 'voided';
      serial: string;            // the serial that was searched/scanned
      product: NonNullable<WarrantyLookupRaw['products']>;
      warranty: WarrantyLookupRaw['warranties'][number];
      daysRemaining: number;     // negative if expired
      claims: WarrantyClaim[];   // replacement history, oldest first
      currentSerial: string;     // latest replacement, else the original
    };
