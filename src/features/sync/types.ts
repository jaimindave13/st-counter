// A mutation kind maps 1:1 to an idempotent Postgres RPC name. Every
// such RPC takes a single `p_payload` jsonb argument and replays safely.
export type QueueKind =
  | 'create_sale'
  | 'record_payment'
  | 'record_mechanic_credit_sale';

// 'pending' — not yet confirmed by the server; the worker keeps retrying.
// 'failed'  — the server rejected it for a real reason (e.g. stock ran
//             out while offline). Terminal; needs human review.
export type QueueStatus = 'pending' | 'failed';

export type QueueRow = {
  id: number;
  client_mutation_id: string;
  kind: QueueKind;
  payload: string; // JSON string of the RPC payload
  status: QueueStatus;
  attempts: number;
  last_error: string | null;
  created_at: string;
  updated_at: string;
};

export type QueueCounts = { pending: number; failed: number };
