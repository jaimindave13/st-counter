import { create } from 'zustand';
import * as Crypto from 'expo-crypto';
import {
  isValidPhone,
  type CartLine,
  type CreateSaleResponse,
  type CustomerDraft,
  type PaymentDraft,
  type SaleDraft,
} from '../types';

// Default to 'new' — most sales should capture the customer so the
// warranty links to a name + phone. Walk-in stays one tap away.
function emptyCustomer(): CustomerDraft {
  return { mode: 'new' };
}

function emptyPayment(): PaymentDraft {
  return { uiPayMode: 'cash', exchangeCredit: 0, amountReceived: null };
}

// IST-local YYYY-MM-DD for today — sale_date defaults here, can be backdated.
function todayISO(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function newDraft(): SaleDraft {
  return {
    clientMutationId: Crypto.randomUUID(),
    step: 1,
    saleDate: todayISO(),
    lines: [],
    customer: emptyCustomer(),
    payment: emptyPayment(),
    result: null,
    offline: false,
  };
}

type Actions = {
  init: () => void;
  reset: () => void;
  setStep: (step: SaleDraft['step']) => void;
  setSaleDate: (iso: string) => void;

  addLine: (line: Omit<CartLine, 'lineId' | 'serials'> & { serials?: string[] }) => void;
  updateLine: (lineId: string, patch: Partial<CartLine>) => void;
  setLineQty: (lineId: string, qty: number) => void;
  setLineSerial: (lineId: string, index: number, serial: string) => void;
  removeLine: (lineId: string) => void;

  setCustomer: (patch: Partial<CustomerDraft>) => void;
  setCustomerMode: (mode: CustomerDraft['mode']) => void;

  setPayment: (patch: Partial<PaymentDraft>) => void;

  setResult: (r: CreateSaleResponse) => void;
  setOffline: () => void;
};

type Selectors = {
  mrpSubtotal: () => number;       // sum of mrp * qty
  subtotal: () => number;          // sum of unit_price * qty (post-discount)
  discount: () => number;          // mrpSubtotal − subtotal
  defaultExchangeTotal: () => number; // sum of defaultExchange * qty (buyback)
  total: () => number;             // subtotal − exchange_credit
  isDirty: () => boolean;
  isCartValid: () => boolean;
  isCustomerValid: () => boolean;
  isPaymentValid: () => boolean;
};

type Store = SaleDraft & Actions & Selectors;

function clampSerials(existing: string[], qty: number): string[] {
  if (existing.length === qty) return existing;
  if (qty > existing.length) {
    return [...existing, ...Array(qty - existing.length).fill('')];
  }
  return existing.slice(0, qty);
}

export const useSaleDraft = create<Store>((set, get) => ({
  ...newDraft(),

  init: () => set(newDraft()),
  reset: () => set(newDraft()),
  setStep: (step) => set({ step }),
  setSaleDate: (iso) => set({ saleDate: iso }),

  addLine: (line) =>
    set((s) => ({
      lines: [
        ...s.lines,
        {
          lineId: Crypto.randomUUID(),
          productId: line.productId,
          brand: line.brand,
          model: line.model,
          ah: line.ah,
          mrp: line.mrp,
          unitPrice: line.unitPrice,
          qty: line.qty,
          serials: clampSerials(line.serials ?? [], line.qty),
          availableQty: line.availableQty,
          warrantyMonths: line.warrantyMonths,
          defaultExchange: line.defaultExchange,
        },
      ],
    })),

  updateLine: (lineId, patch) =>
    set((s) => ({
      lines: s.lines.map((l) => {
        if (l.lineId !== lineId) return l;
        const next = { ...l, ...patch };
        if (patch.qty !== undefined) next.serials = clampSerials(next.serials, next.qty);
        return next;
      }),
    })),

  setLineQty: (lineId, qty) => {
    if (qty < 1) qty = 1;
    get().updateLine(lineId, { qty });
  },

  setLineSerial: (lineId, index, serial) =>
    set((s) => ({
      lines: s.lines.map((l) => {
        if (l.lineId !== lineId) return l;
        const serials = [...l.serials];
        serials[index] = serial.trim().toUpperCase();
        return { ...l, serials };
      }),
    })),

  removeLine: (lineId) =>
    set((s) => ({ lines: s.lines.filter((l) => l.lineId !== lineId) })),

  setCustomer: (patch) =>
    set((s) => ({ customer: { ...s.customer, ...patch } })),

  setCustomerMode: (mode) =>
    set(() => ({ customer: { mode } })),  // reset other fields when mode changes

  setPayment: (patch) =>
    set((s) => ({ payment: { ...s.payment, ...patch } })),

  setResult: (r) => set({ result: r, step: 4 }),

  // Sale couldn't reach the server — it's queued and will sync later.
  setOffline: () => set({ offline: true, step: 4 }),

  mrpSubtotal: () =>
    get().lines.reduce((sum, l) => sum + l.qty * Math.max(l.mrp, l.unitPrice), 0),

  subtotal: () =>
    get().lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0),

  discount: () => {
    const s = get();
    return Math.max(0, s.mrpSubtotal() - s.subtotal());
  },

  defaultExchangeTotal: () =>
    get().lines.reduce((sum, l) => sum + l.qty * (l.defaultExchange || 0), 0),

  total: () => {
    const s = get();
    return Math.max(0, s.subtotal() - s.payment.exchangeCredit);
  },

  isDirty: () => {
    const s = get();
    if (s.result !== null || s.lines.length > 0) return true;
    const c = s.customer;
    return !!(
      c.existingId ||
      c.name?.trim() ||
      c.phone?.trim() ||
      c.vehicle?.trim() ||
      c.vehicleNumber?.trim()
    );
  },

  isCartValid: () => {
    const s = get();
    if (s.lines.length === 0) return false;
    return s.lines.every(
      (l) =>
        l.qty >= 1 &&
        l.unitPrice >= 0 &&
        (l.availableQty == null || l.qty <= l.availableQty) &&
        l.serials.length === l.qty &&
        l.serials.every((sn) => sn.trim().length > 0),
    );
  },

  isCustomerValid: () => {
    const c = get().customer;
    if (c.mode === 'walkin') return true;
    if (c.mode === 'existing') return !!c.existingId;
    return !!(c.name && c.name.trim() && c.phone && isValidPhone(c.phone));
  },

  isPaymentValid: () => {
    const s = get();
    if (s.payment.exchangeCredit < 0) return false;
    if (s.payment.exchangeCredit > s.subtotal()) return false;
    return true;
  },
}));
