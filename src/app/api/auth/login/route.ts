import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { pool } from '@/backend/lib/db';
import { signToken, setSessionCookie } from '@/backend/lib/auth';

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password are required' }, { status: 400 });
    }

    // Connect to DB and fetch user
    const client = await pool.connect();
    let user;
    try {
      const res = await client.query('SELECT id, username, password_hash, role, account_status FROM employees WHERE username = $1', [username]);
      user = res.rows[0];
    } finally {
      client.release();
    }

    // Generic error to prevent user enumeration
    if (!user) {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    if (user.account_status !== 'active') {
      return NextResponse.json({ error: 'Account is disabled' }, { status: 403 });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!passwordMatch) {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    // Generate token
    const token = await signToken({
      id: user.id,
      username: user.username,
      role: user.role
    });

    // Set cookie
    await setSessionCookie(token);

    // AUDIT LOG
    const { logActivity } = await import('@/backend/lib/audit');
    await logActivity({
      userId: user.id,
      userName: user.username,
      role: user.role,
      actionType: 'LOGIN',
      entityType: 'SESSION',
      entityId: user.id
    });

    // Update last login
    const updateClient = await pool.connect();
    try {
      await updateClient.query('UPDATE employees SET last_login = NOW() WHERE id = $1', [user.id]);
    } catch(e) {
      // Non-critical, ignore
      console.error('Failed to update last_login', e);
    } finally {
      updateClient.release();
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
