import { NextResponse } from 'next/server';
import { pool } from '@/backend/lib/db';
import { getSession } from '@/backend/lib/auth';
import { eventBus } from '@/backend/lib/event-bus';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = await pool.connect();
    try {
      const res = await client.query('SELECT * FROM categories ORDER BY created_at ASC');
      return NextResponse.json({ categories: res.rows });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    // 1. Double check RBAC session natively
    const session = await getSession();
    if (!session || (session.role !== 'admin' && session.role !== 'employee')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { name } = body;

    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Valid category name is required' }, { status: 400 });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const client = await pool.connect();
    try {
      const res = await client.query(
        'INSERT INTO categories (name, slug) VALUES ($1, $2) RETURNING *',
        [name, slug]
      );
      
      const newCategory = res.rows[0];

      // Broadcast Event
      eventBus.broadcast('CATEGORY_MUTATION', { action: 'CREATE', category: newCategory });

      const { logActivity } = await import('@/backend/lib/audit');
      await logActivity({
        userId: session.id,
        userName: session.username,
        role: session.role,
        actionType: 'CREATE',
        entityType: 'CATEGORY',
        entityId: newCategory.id,
        newValue: newCategory
      });

      return NextResponse.json({ success: true, category: newCategory }, { status: 201 });
    } catch (e: any) {
      if (e.code === '23505') {
        // Unique constraint violation
        return NextResponse.json({ error: 'Category with this name or slug already exists' }, { status: 400 });
      }
      throw e;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
