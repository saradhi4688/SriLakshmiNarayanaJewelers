import { NextResponse } from 'next/server';
import { pool } from '@/backend/lib/db';
import { getSession } from '@/backend/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'customer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await pool.connect();
    try {
      const res = await client.query(`
        SELECT c.id as cart_id, c.quantity, p.* 
        FROM carts c 
        JOIN products p ON c.product_id = p.id 
        WHERE c.customer_id = $1
      `, [session.id]);
      
      return NextResponse.json({ success: true, items: res.rows });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Cart GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'customer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId, quantity = 1 } = await req.json();
    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      const res = await client.query(
        `INSERT INTO carts (customer_id, product_id, quantity) 
         VALUES ($1, $2, $3) 
         ON CONFLICT (customer_id, product_id) 
         DO UPDATE SET quantity = carts.quantity + $3 
         RETURNING id, quantity`,
        [session.id, productId, quantity]
      );
      
      return NextResponse.json({ success: true, cartItem: res.rows[0] });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Cart POST error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'customer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId, quantity } = await req.json();
    if (!productId || quantity === undefined) {
      return NextResponse.json({ error: 'Product ID and quantity are required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      if (quantity <= 0) {
        await client.query('DELETE FROM carts WHERE customer_id = $1 AND product_id = $2', [session.id, productId]);
      } else {
        await client.query('UPDATE carts SET quantity = $1 WHERE customer_id = $2 AND product_id = $3', [quantity, session.id, productId]);
      }
      return NextResponse.json({ success: true });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Cart PUT error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'customer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');
    
    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      await client.query(
        'DELETE FROM carts WHERE customer_id = $1 AND product_id = $2',
        [session.id, productId]
      );
      
      return NextResponse.json({ success: true });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Cart DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
