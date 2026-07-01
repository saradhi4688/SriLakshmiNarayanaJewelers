import { NextResponse } from 'next/server';
import { pool } from '@/backend/lib/db';
import { getSession } from '@/backend/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const client = await pool.connect();
    try {
      const res = await client.query(`
        SELECT 
          id, action_type, entity_type, entity_id, previous_value, new_value, 
          (timestamp AT TIME ZONE 'UTC') as created_at, user_name, role as user_role
        FROM audit_logs
        ORDER BY timestamp DESC
        LIMIT 50
      `);

      return NextResponse.json({ logs: res.rows });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Audit Fetch Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
