import { NextResponse } from 'next/server';
import { pool } from '@/backend/lib/db';
import bcrypt from 'bcryptjs';
import { signToken, setSessionCookie } from '@/backend/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      const res = await client.query('SELECT id, name, email, password_hash FROM customers WHERE email = $1', [email]);
      const customer = res.rows[0];

      if (!customer) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }

      const isValid = await bcrypt.compare(password, customer.password_hash);
      
      if (!isValid) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }

      // Issue token
      const token = await signToken({
        id: customer.id,
        username: customer.name,
        role: 'customer'
      });

      await setSessionCookie(token);

      return NextResponse.json({ 
        success: true, 
        user: { id: customer.id, name: customer.name, email: customer.email, role: 'customer' } 
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Customer login error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
