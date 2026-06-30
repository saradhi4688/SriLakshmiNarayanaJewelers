import { NextResponse } from 'next/server';
import { getSession } from '@/backend/lib/auth';
import { pool } from '@/backend/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Verify user still exists and is active in DB
    const client = await pool.connect();
    let user;
    try {
      if (session.role === 'customer') {
        const res = await client.query(
          'SELECT id, name as full_name, email, created_at FROM customers WHERE id = $1', 
          [session.id]
        );
        user = res.rows[0];
        if (user) {
          user.role = 'customer';
        }
      } else {
        const res = await client.query(
          'SELECT id, full_name, username, email, role, account_status, last_login, created_at FROM employees WHERE id = $1', 
          [session.id]
        );
        user = res.rows[0];
      }
    } finally {
      client.release();
    }

    if (!user || (user.role !== 'customer' && user.account_status !== 'active')) {
      return NextResponse.json({ error: 'Account not active or not found' }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
