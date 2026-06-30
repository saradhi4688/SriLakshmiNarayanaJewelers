import { NextResponse } from 'next/server';
import { clearSessionCookie, getSession } from '@/backend/lib/auth';

export async function POST() {
  try {
    const session = await getSession();
    if (session) {
      const { logActivity } = await import('@/backend/lib/audit');
      await logActivity({
        userId: session.id,
        userName: session.username,
        role: session.role,
        actionType: 'LOGOUT',
        entityType: 'SESSION',
        entityId: session.id
      });
    }

    await clearSessionCookie();
    return NextResponse.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
