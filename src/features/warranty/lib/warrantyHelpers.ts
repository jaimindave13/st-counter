import type { WarrantyClaim, WarrantyReason, WarrantyView } from '../types';

export function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function daysBetween(fromISO: string, toISO: string): number {
  const a = new Date(fromISO + 'T00:00:00');
  const b = new Date(toISO + 'T00:00:00');
  return Math.round((a.getTime() - b.getTime()) / 86_400_000);
}

export function computeKind(
  status: string,
  daysRemaining: number,
): 'active' | 'expired' | 'claimed' | 'voided' {
  if (status === 'voided') return 'voided';
  // NOTE: a replacement no longer sets the warranty to 'claimed'; the
  // warranty stays 'active' until expiry. We keep handling 'claimed' for
  // legacy / manually-closed rows.
  if (status === 'claimed') return 'claimed';
  if (status === 'expired' || daysRemaining < 0) return 'expired';
  return 'active';
}

// Maps the embedded warranty_claims rows (with aliased serial joins) into
// the clean WarrantyClaim shape, oldest first.
export function mapClaims(raw: any[] | null | undefined): WarrantyClaim[] {
  return (raw ?? [])
    .map((c) => ({
      id: c.id as string,
      claimedOn: c.claimed_on as string,
      reason: c.reason as WarrantyReason,
      reasonNote: (c.reason_note ?? null) as string | null,
      failedSerial: c.failed_serial?.serial ?? null,
      replacementSerial: c.replacement_serial?.serial ?? null,
    }))
    .sort((a, b) => (a.claimedOn < b.claimedOn ? -1 : 1));
}

// The battery currently with the customer: latest replacement, else original.
export function currentSerialFrom(originalSerial: string, claims: WarrantyClaim[]): string {
  for (let i = claims.length - 1; i >= 0; i--) {
    if (claims[i].replacementSerial) return claims[i].replacementSerial!;
  }
  return originalSerial;
}

export const REASON_LABEL: Record<WarrantyReason, string> = {
  dead_cell: 'Dead cell',
  low_backup: 'Low backup',
  salt_corrosion: 'Salt corrosion',
  other: 'Other',
};

// Shared nested select for a full warranty row + replacement history.
// `innerCustomer` makes the customer join an inner join so a filter on
// customers.phone actually narrows the parent rows (phone lookup).
export function warrantySelect(innerCustomer = false): string {
  return `
    id, sold_on, expires_on, warranty_months, status,
    serial_numbers ( serial, products ( id, brand, model, ah, vehicle_type, warranty_months ) ),
    customers${innerCustomer ? '!inner' : ''} ( id, name, phone, vehicle, vehicle_number ),
    sales ( id, invoice_no ),
    warranty_claims (
      id, claimed_on, reason, reason_note,
      failed_serial:serial_numbers!failed_serial_id ( serial ),
      replacement_serial:serial_numbers!replacement_serial_id ( serial )
    )
  `;
}

// Builds a WarrantyView from a warranties row fetched with warrantySelect().
// `scannedSerial` overrides the displayed serial (serial-lookup highlights
// the battery that was actually scanned).
export function warrantyRowToView(row: any, scannedSerial?: string): WarrantyView | null {
  const sn = row.serial_numbers;
  const product = sn?.products ?? null;
  if (!product) return null;

  const daysRemaining = daysBetween(row.expires_on, todayISO());
  const kind = computeKind(row.status, daysRemaining);
  const claims = mapClaims(row.warranty_claims);
  const originalSerial = sn?.serial ?? '—';

  return {
    kind,
    serial: scannedSerial ?? originalSerial,
    product,
    warranty: {
      id: row.id,
      sold_on: row.sold_on,
      expires_on: row.expires_on,
      warranty_months: row.warranty_months,
      status: row.status,
      customers: row.customers ?? null,
      sales: row.sales ?? null,
    },
    daysRemaining,
    claims,
    currentSerial: currentSerialFrom(originalSerial, claims),
  };
}

export function fmtDate(iso: string): string {
  const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

type WarrantyKindView = Extract<
  WarrantyView,
  { kind: 'active' | 'expired' | 'claimed' | 'voided' }
>;

// Plain-text warranty summary for Share / WhatsApp.
export function buildWarrantyText(v: WarrantyKindView): string {
  const p = v.product;
  const w = v.warranty;
  const lines: string[] = [
    'Shubham Tradelink — Warranty',
    `${p.brand} ${p.model}${p.ah ? ` (${p.ah}Ah)` : ''}`,
    `Serial: ${v.currentSerial}`,
    `Status: ${v.kind.toUpperCase()}${v.kind === 'active' ? ` — ${v.daysRemaining} days left` : ''}`,
    `Sold: ${fmtDate(w.sold_on)} · ${w.warranty_months} months`,
    `Expires: ${fmtDate(w.expires_on)}`,
  ];
  if (w.sales?.invoice_no) lines.push(`Invoice: ${w.sales.invoice_no}`);
  if (v.claims.length) lines.push(`Replacements so far: ${v.claims.length}`);
  return lines.join('\n');
}

// wa.me number helper now lives in the shared phone lib; re-exported here
// so existing warranty call sites keep importing it from one place.
export { waNumber } from '../../../lib/phone';
