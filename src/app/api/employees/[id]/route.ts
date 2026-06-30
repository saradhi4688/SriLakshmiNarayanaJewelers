import { NextResponse } from 'next/server';
import { pool } from '@/backend/lib/db';
import { getSession } from '@/backend/lib/auth';
import { eventBus } from '@/backend/lib/event-bus';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const id = (await params).id;
    const body = await req.json();
    const { role, account_status, password } = body;

    const client = await pool.connect();
    try {
      const existing = await client.query('SELECT * FROM employees WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
      }

      let query = 'UPDATE employees SET role = COALESCE($1, role), account_status = COALESCE($2, account_status)';
      const values: any[] = [role, account_status];
      let valueIndex = 3;

      if (password) {
        const passwordHash = await bcrypt.hash(password, 10);
        query += `, password_hash = $${valueIndex}`;
        values.push(passwordHash);
        valueIndex++;
      }

      query += ` WHERE id = $${valueIndex} RETURNING id, username, role, account_status, created_at`;
      values.push(id);

      const res = await client.query(query, values);
      const updatedEmployee = res.rows[0];

      eventBus.broadcast('EMPLOYEE_MUTATION', { action: 'UPDATE', employee: updatedEmployee });

      const { logActivity } = await import('@/backend/lib/audit');
      await logActivity({
        userId: session.id,
        userName: session.username,
        role: session.role,
        actionType: 'UPDATE',
        entityType: 'EMPLOYEE',
        entityId: id,
        previousValue: { role: existing.rows[0].role, account_status: existing.rows[0].account_status },
        newValue: { role: updatedEmployee.role, account_status: updatedEmployee.account_status }
      });

      return NextResponse.json({ employee: updatedEmployee });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Employees PUT error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const id = (await params).id;

    // Prevent self-deletion
    if (session.id === id) {
      return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      const res = await client.query('DELETE FROM employees WHERE id = $1 RETURNING id, username, role', [id]);
      
      if (res.rows.length === 0) {
        return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
      }

      const deletedEmployee = res.rows[0];

      eventBus.broadcast('EMPLOYEE_MUTATION', { action: 'DELETE', employee: deletedEmployee });

      const { logActivity } = await import('@/backend/lib/audit');
      await logActivity({
        userId: session.id,
        userName: session.username,
        role: session.role,
        actionType: 'DELETE',
        entityType: 'EMPLOYEE',
        entityId: id,
        previousValue: deletedEmployee
      });

      return NextResponse.json({ success: true, employee: deletedEmployee });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Employees DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
