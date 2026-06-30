import { NextResponse } from 'next/server';
import { pool } from '@/backend/lib/db';
import { getSession } from '@/backend/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // 1. Enforce RBAC
    const session = await getSession();
    if (!session || (session.role !== 'admin' && session.role !== 'employee')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const client = await pool.connect();
    try {
      // 2. Perform native optimized SQL aggregate queries
      
      // Total Valuation & Unique Items
      const overviewRes = await client.query(`
        SELECT 
          COUNT(id) as total_items, 
          COALESCE(SUM(price_inr * stock_count), 0) as total_valuation 
        FROM products 
        WHERE status != 'archived'
      `);
      
      // Low Stock Count
      const lowStockRes = await client.query(`
        SELECT COUNT(id) as low_stock_count 
        FROM products 
        WHERE stock_count <= 5 AND status != 'archived'
      `);

      // Category Segmentation
      const categoryRes = await client.query(`
        SELECT c.name as category, COUNT(p.id) as count 
        FROM categories c 
        LEFT JOIN products p ON c.id = p.category_id AND p.status != 'archived'
        GROUP BY c.id, c.name 
        ORDER BY count DESC
      `);

      // Construct final JSON payload
      const payload = {
        totalValuation: Number(overviewRes.rows[0].total_valuation),
        totalUniqueItems: Number(overviewRes.rows[0].total_items),
        lowStockCount: Number(lowStockRes.rows[0].low_stock_count),
        categorySegmentation: categoryRes.rows.map((row: any) => ({
          category: row.category,
          count: Number(row.count)
        }))
      };

      return NextResponse.json(payload);
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
