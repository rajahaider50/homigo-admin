// Append-only audit trail + RTDB live activity used by the dashboard and apps.
import {FieldValue} from 'firebase-admin/firestore';
import {services} from './admin.js';

export type AuditInput = {
  actorUid: string;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  summary: string;
  reason?: string;
  type?: string;
  meta?: Record<string, unknown>;
};

export async function writeAudit(input: AuditInput) {
  const {firestore, database} = services();
  const at = Date.now();
  const entry = {
    actorUid: input.actorUid,
    actorEmail: input.actorEmail || '',
    actorRole: input.actorRole || 'ADMIN',
    action: input.action,
    targetType: input.targetType || '',
    targetId: input.targetId || '',
    summary: input.summary,
    reason: input.reason || '',
    type: input.type || input.targetType || 'system',
    text: input.summary,
    by: input.actorEmail || input.actorUid,
    at,
    meta: input.meta || {},
    createdAt: FieldValue.serverTimestamp(),
  };
  const result = await firestore.collection('auditLogs').add(entry);
  try {
    await database.ref('liveActivity').push({text: input.summary, type: entry.type, at, by: entry.by});
  } catch {
    // Live activity is a convenience feed; the audit record is authoritative.
  }
  return result.id;
}
