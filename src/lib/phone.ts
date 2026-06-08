// Indian mobile number helpers. The server's normalize_phone() runs
// inside the sale/customer RPCs, but plain table inserts (mechanics,
// customers) don't go through it — so the client normalizes first.

// Valid: 10 digits starting 6-9, optional +91 / 91 prefix.
export function isValidPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  return /^(\+?91)?[6-9]\d{9}$/.test(cleaned);
}

// Normalize to +91XXXXXXXXXX, mirroring the server for the common case.
export function normalizePhone(raw: string): string {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+')) return cleaned;
  if (/^91[6-9]\d{9}$/.test(cleaned)) return '+' + cleaned;
  if (/^[6-9]\d{9}$/.test(cleaned)) return '+91' + cleaned;
  return '+' + cleaned;
}

// wa.me requires a country-coded number with no '+'. India = 91 + 10 digits.
export function waNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return '91' + digits;
  return digits; // already has a country code (e.g. 9193…)
}
