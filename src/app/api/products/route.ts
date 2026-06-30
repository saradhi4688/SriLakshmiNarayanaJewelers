import { NextResponse } from 'next/server';
import { pool, withTransaction } from '@/backend/lib/db';
import { getSession } from '@/backend/lib/auth';
import { eventBus } from '@/backend/lib/event-bus';
import { uploadImage, deleteImage } from '@/backend/lib/cloudinary';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = await pool.connect();
    try {
      const res = await client.query(`
        SELECT p.*, c.name as category_name, c.slug as category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.status != 'archived'
        ORDER BY p.created_at DESC
      `);
      return NextResponse.json({ products: res.rows });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error fetching products:', error);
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
    const { 
      title, 
      category_id, 
      weight_grams, 
      va_percentage, 
      price_inr, 
      status, 
      image_base64,
      description,
      stock_count,
      specifications
    } = body;

    // Strict Input Validation
    if (!title || !category_id || !image_base64) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    if (Number(weight_grams) < 0 || Number(va_percentage) < 0 || Number(price_inr) < 0 || Number(stock_count) < 0) {
      return NextResponse.json({ error: 'Numeric values must be positive' }, { status: 400 });
    }

    // 2. Upload to Cloudinary FIRST
    let cloudinaryResult;
    try {
      cloudinaryResult = await uploadImage(image_base64, 'sln-jewels/products');
    } catch (error) {
      return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
    }

    // 3. Perform Database Transaction
    try {
      const newProduct = await withTransaction(async (client) => {
        const res = await client.query(
          `INSERT INTO products 
           (title, category_id, weight_grams, va_percentage, price_inr, cloudinary_url, cloudinary_public_id, status, description, stock_count, specifications) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
          [
            title, 
            category_id, 
            Number(weight_grams) || 0, 
            Number(va_percentage) || 0, 
            Number(price_inr) || 0, 
            cloudinaryResult.url,
            cloudinaryResult.publicId, 
            status || 'available',
            description || '',
            Number(stock_count) || 1,
            specifications ? JSON.stringify(specifications) : '{}'
          ]
        );
        return res.rows[0];
      });

      // 4. Success -> Broadcast Real-time Event
      eventBus.broadcast('PRODUCT_MUTATION', { action: 'CREATE', product: newProduct });

      // 5. Audit Log
      const { logActivity } = await import('@/backend/lib/audit');
      await logActivity({
        userId: session.id,
        userName: session.username,
        role: session.role,
        actionType: 'CREATE',
        entityType: 'PRODUCT',
        entityId: newProduct.id,
        newValue: newProduct
      });

      return NextResponse.json({ success: true, product: newProduct }, { status: 201 });

    } catch (dbError: any) {
      console.error('Database transaction failed, executing emergency Cloudinary cleanup:', dbError);
      
      // EMERGENCY CLEANUP: Prevent orphaned file on Cloudinary
      await deleteImage(cloudinaryResult.publicId);
      
      if (dbError.code === '23503') {
        return NextResponse.json({ error: 'Invalid category_id provided' }, { status: 400 });
      }
      return NextResponse.json({ error: 'Database transaction failed' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
