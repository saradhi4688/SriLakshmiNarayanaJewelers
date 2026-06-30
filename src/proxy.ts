import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// Define the secret key identically to auth.ts for Edge runtime
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_development_only_please_change';
const key = new TextEncoder().encode(JWT_SECRET);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Paths that require authentication
  const isDashboardRoute = pathname.startsWith('/dashboard');
  const isAdminApiRoute = pathname.startsWith('/api/admin');
  
  if (isDashboardRoute || isAdminApiRoute) {
    const token = request.cookies.get('auth_token')?.value;
    let payload = null;

    if (token) {
      try {
        const verified = await jwtVerify(token, key);
        payload = verified.payload;
      } catch (err) {
        // Token invalid or expired
      }
    }

    if (!payload) {
      // Unauthenticated access
      if (isAdminApiRoute) {
        return NextResponse.json({ error: 'Unauthorized access' }, { status: 401 });
      } else {
        // Redirect pages to login
        const loginUrl = new URL('/login', request.url);
        // Optional: save intended destination
        loginUrl.searchParams.set('callbackUrl', pathname);
        return NextResponse.redirect(loginUrl);
      }
    }

    // Role-Based Access Control (RBAC)
    // Only 'admin' role can access /api/admin routes
    if (isAdminApiRoute && payload.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' }, 
        { status: 403 }
      );
    }
  }

  // Redirect authenticated users away from login
  if (pathname === '/login') {
    const token = request.cookies.get('auth_token')?.value;
    if (token) {
      try {
        await jwtVerify(token, key);
        return NextResponse.redirect(new URL('/dashboard', request.url));
      } catch (err) {}
    }
  }

  return NextResponse.next();
}

export const config = {
  // Apply middleware to specific routes for performance
  matcher: ['/dashboard/:path*', '/api/admin/:path*', '/login'],
};
