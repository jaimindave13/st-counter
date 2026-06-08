import { getDb } from '../../lib/db';
import type { QueueCounts, QueueKind, QueueRow } from './types';

const nowIso = () => new Date().toISOString();

// Persist a mutation before it is attempted. Upsert on client_mutation_id
// so a retry after a fixed-up failure reuses the same idempotency key and
// revives the row to 'pending' with the corrected payload.
export async function enqueue(
  kind: QueueKind,
  clientMutationId: string,
  payload: unknown,
): Promise<void> {
  const db = await getDb();
  const ts = nowIso();
  await db.runAsync(
    `INSERT INTO mutation_queue
       (client_mutation_id, kind, payload, status, attempts, last_error, created_at, updated_at)
     VALUES (?, ?, ?, 'pending', 0, NULL, ?, ?)
     ON CONFLICT(client_mutation_id) DO UPDATE SET
       payload    = excluded.payload,
       status     = 'pending',
       attempts   = 0,
       last_error = NULL,
       updated_at = excluded.updated_at`,
    [clientMutationId, kind, JSON.stringify(payload), ts, ts],
  );
}

export async function listPending(): Promise<QueueRow[]> {
  const db = await getDb();
  return db.getAllAsync<QueueRow>(
    `SELECT * FROM mutation_queue WHERE status = 'pending' ORDER BY id ASC`,
  );
}

// Confirmed by the server — drop it. The server's idempotency_keys table
// covers any duplicate replay, so we don't need to keep 'done' rows.
export async function removeRow(clientMutationId: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(`DELETE FROM mutation_queue WHERE client_mutation_id = ?`, [
    clientMutationId,
  ]);
}

// Terminal rejection — keep the row for review.
export async function markFailed(
  clientMutationId: string,
  error: string,
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE mutation_queue
        SET status = 'failed', attempts = attempts + 1, last_error = ?, updated_at = ?
      WHERE client_mutation_id = ?`,
    [error, nowIso(), clientMutationId],
  );
}

// Still pending, just record that an attempt was made and failed.
export async function bumpAttempt(
  clientMutationId: string,
  error: string,
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE mutation_queue
        SET attempts = attempts + 1, last_error = ?, updated_at = ?
      WHERE client_mutation_id = ?`,
    [error, nowIso(), clientMutationId],
  );
}

export async function getCounts(): Promise<QueueCounts> {
  const db = await getDb();
  const row = await db.getFirstAsync<{
    pending: number | null;
    failed: number | null;
  }>(
    `SELECT
       SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
       SUM(CASE WHEN status = 'failed'  THEN 1 ELSE 0 END) AS failed
     FROM mutation_queue`,
  );
  return { pending: row?.pending ?? 0, failed: row?.failed ?? 0 };
}
