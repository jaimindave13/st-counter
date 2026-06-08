import { queryClient } from '../../lib/queryClient';
import { supabase } from '../../lib/supabase';
import { isTransientError, errorText } from './classify';
import { bumpAttempt, listPending, markFailed, removeRow } from './queue';

// Lists touched by a replayed mutation — superset across all queue kinds.
const INVALIDATE_KEYS = [
  ['dashboard_today'],
  ['inventory_view'],
  ['activity_logs'],
  ['low_stock'],
  ['mechanic_balances'],
  ['mechanic_ledger'],
];

let draining = false;

// Replay every pending mutation, oldest first. Safe to call repeatedly —
// a call while a drain is already running is a no-op.
export async function drainQueue(): Promise<void> {
  if (draining) return;
  draining = true;
  let anySucceeded = false;

  try {
    const rows = await listPending();
    for (const row of rows) {
      try {
        const { error } = await supabase.rpc(row.kind, {
          p_payload: JSON.parse(row.payload) as unknown as never,
        });

        if (!error) {
          // Server confirmed (or replayed via idempotency_keys).
          await removeRow(row.client_mutation_id);
          anySucceeded = true;
          continue;
        }

        if (isTransientError(error)) {
          // Network is down — no point trying the rest now.
          await bumpAttempt(row.client_mutation_id, errorText(error));
          break;
        }

        // Terminal: stock ran out, serial conflict, etc. Park for review.
        await markFailed(row.client_mutation_id, errorText(error));
      } catch (e) {
        // Thrown fetch failure — transient, stop draining.
        await bumpAttempt(row.client_mutation_id, errorText(e));
        break;
      }
    }
  } finally {
    draining = false;
  }

  if (anySucceeded) {
    for (const queryKey of INVALIDATE_KEYS) {
      queryClient.invalidateQueries({ queryKey });
    }
  }
}
