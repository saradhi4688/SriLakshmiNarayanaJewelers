import { NextResponse } from 'next/server';
import { pool } from '@/backend/lib/db';
import { getSession } from '@/backend/lib/auth';
import bcrypt from 'bcryptjs';
import { eventBus } from '@/backend/lib/event-bus';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const client = await pool.connect();
    try {
      // Don't fetch password hashes
      const res = await client.query('SELECT id, username, role, account_status, created_at FROM employees ORDER BY created_at DESC');
      return NextResponse.json({ employees: res.rows });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Employees GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { username, password, role, full_name } = body;

    if (!username || !password || !role || !full_name) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (role !== 'admin' && role !== 'employee') {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      // Check if username exists
      const existing = await client.query('SELECT id FROM employees WHERE username = $1', [username]);
      if (existing.rows.length > 0) {
        return NextResponse.json({ error: 'Username already exists' }, { status: 409 });
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const res = await client.query(
        'INSERT INTO employees (full_name, username, password_hash, role, account_status) VALUES ($1, $2, $3, $4, $5) RETURNING id, full_name, username, role, account_status, created_at',
        [full_name, username, passwordHash, role, 'active']
      );

      const newEmployee = res.rows[0];

      // Broadcast and Audit
      eventBus.broadcast('EMPLOYEE_MUTATION', { action: 'CREATE', employee: newEmployee });
      
      const { logActivity } = await import('@/backend/lib/audit');
      await logActivity({
        userId: session.id,
        userName: session.username,
        role: session.role,
        actionType: 'CREATE',
        entityType: 'EMPLOYEE',
        entityId: newEmployee.id,
        newValue: newEmployee
      });

      return NextResponse.json({ employee: newEmployee }, { status: 201 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Employees POST error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
