import { NextResponse } from 'next/server';
import { pool } from '@/backend/lib/db';
import { getSession } from '@/backend/lib/auth';
import { eventBus } from '@/backend/lib/event-bus';

export const dynamic = 'force-dynamic';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'admin' && session.role !== 'employee')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const id = (await params).id;
    const body = await req.json();
    const { name } = body;

    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Valid category name is required' }, { status: 400 });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const client = await pool.connect();
    try {
      const oldRes = await client.query('SELECT * FROM categories WHERE id = $1', [id]);
      const oldCategory = oldRes.rows[0];

      if (!oldCategory) {
        return NextResponse.json({ error: 'Category not found' }, { status: 404 });
      }

      const res = await client.query(
        'UPDATE categories SET name = $1, slug = $2 WHERE id = $3 RETURNING *',
        [name, slug, id]
      );
      
      const newCategory = res.rows[0];
      eventBus.broadcast('CATEGORY_MUTATION', { action: 'UPDATE', category: newCategory });

      const { logActivity } = await import('@/backend/lib/audit');
      await logActivity({
        userId: session.id,
        userName: session.username,
        role: session.role,
        actionType: 'UPDATE',
        entityType: 'CATEGORY',
        entityId: id,
        previousValue: oldCategory,
        newValue: newCategory
      });

      return NextResponse.json({ success: true, category: newCategory });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'admin' && session.role !== 'employee')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const id = (await params).id;

    const client = await pool.connect();
    try {
      // STRICT ORPHAN PREVENTION: Check if any products are linked
      const checkRes = await client.query('SELECT count(*) as count FROM products WHERE category_id = $1', [id]);
      const productCount = parseInt(checkRes.rows[0].count, 10);

      if (productCount > 0) {
        return NextResponse.json(
          { error: `Cannot delete category. There are ${productCount} products linked to this category.` }, 
          { status: 400 }
        );
      }

      // Safe to delete
      const res = await client.query('DELETE FROM categories WHERE id = $1 RETURNING *', [id]);
      
      if (res.rowCount === 0) {
        return NextResponse.json({ error: 'Category not found' }, { status: 404 });
      }

      const deletedCategory = res.rows[0];
      eventBus.broadcast('CATEGORY_MUTATION', { action: 'DELETE', category: deletedCategory });

      const { logActivity } = await import('@/backend/lib/audit');
      await logActivity({
        userId: session.id,
        userName: session.username,
        role: session.role,
        actionType: 'DELETE',
        entityType: 'CATEGORY',
        entityId: id,
        previousValue: deletedCategory
      });

      return NextResponse.json({ success: true, message: 'Category deleted safely' });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
