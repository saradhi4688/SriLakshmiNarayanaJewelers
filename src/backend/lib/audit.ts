import { pool } from '@/backend/lib/db';
import { eventBus } from '@/backend/lib/event-bus';

export type AuditLogParams = {
  userId: string;
  userName: string;
  role: string;
  actionType: string;
  entityType: string;
  entityId: string;
  previousValue?: any;
  newValue?: any;
};

/**
 * Unalterable Audit Logger
 * Writes directly to the Neon audit_logs table and broadcasts to the real-time stream.
 */
export async function logActivity(params: AuditLogParams): Promise<void> {
  const { userId, userName, role, actionType, entityType, entityId, previousValue, newValue } = params;

  try {
    const client = await pool.connect();
    try {
      const res = await client.query(
        `INSERT INTO audit_logs 
         VALUES ($1, $2, $3, $4, $5, $6) 
         RETURNING id, user_id, action_type, entity_type, entity_id, previous_value, new_value, (timestamp AT TIME ZONE 'UTC') as timestamp`,
        [
          userId,
          actionType,
          entityType,
          entityId,
          previousValue ? JSON.stringify(previousValue) : null,
          newValue ? JSON.stringify(newValue) : null
        ]
      );
      
      const newLogEntry = {
        ...res.rows[0],
        user_name: userName,
        user_role: role
      };

      // Broadcast to real-time stream
      eventBus.broadcast('AUDIT_LOG_STREAM', newLogEntry);

    } finally {
      client.release();
    }
  } catch (error) {
    console.error('CRITICAL: Failed to write audit log:', error);
    // We don't necessarily want to crash the main request if logging fails, 
    // but in a strict compliance system, we might throw here.
    // For now, we log the error securely.
  }
}
