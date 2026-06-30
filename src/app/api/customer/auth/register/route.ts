import { NextResponse } from 'next/server';
import { pool } from '@/backend/lib/db';
import bcrypt from 'bcryptjs';
import { signToken, setSessionCookie } from '@/backend/lib/auth';

export async function POST(req: Request) {
  try {
    const { name, email, password, phone } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      // Check if user already exists
      const existing = await client.query('SELECT id FROM customers WHERE email = $1', [email]);
      if (existing.rows.length > 0) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
      }

      const passwordHash = await bcrypt.hash(password, 10);

      // Insert new customer
      const res = await client.query(
        'INSERT INTO customers (name, email, password_hash, phone) VALUES ($1, $2, $3, $4) RETURNING id, name, email',
        [name, email, passwordHash, phone || null]
      );
      
      const newCustomer = res.rows[0];

      // Sign in automatically
      const token = await signToken({
        id: newCustomer.id,
        username: newCustomer.name,
        role: 'customer'
      });

      await setSessionCookie(token);

      return NextResponse.json({ success: true, user: newCustomer });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
