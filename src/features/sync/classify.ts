// Decide whether a failed mutation should be retried or surfaced.
//
// A *transient* error means the request never reached Postgres — the
// device is offline or the network dropped. Those are safe to replay.
// A PostgREST/Postgres error always carries a non-empty `code` (an HTTP
// status or a SQLSTATE like 'P0001'); a raw fetch failure does not.
export function isTransientError(error: unknown): boolean {
  if (!error) return false;
  if (typeof error === 'object') {
    const code = (error as { code?: unknown }).code;
    if (typeof code === 'string' && code.length > 0) return false;
  }
  return true;
}

export function errorText(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null) {
    const o = error as Record<string, unknown>;
    if (typeof o.message === 'string' && o.message) return o.message;
    if (typeof o.details === 'string' && o.details) return o.details;
    try {
      return JSON.stringify(o);
    } catch {
      return 'Unknown error';
    }
  }
  return String(error);
}
