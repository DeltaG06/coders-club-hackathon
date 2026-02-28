import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that don't require authentication
const PUBLIC_PATHS = ['/login'];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Allow public paths
    if (PUBLIC_PATHS.some(path => pathname.startsWith(path))) {
        return NextResponse.next();
    }

    // Check for auth token in cookies
    const token = request.cookies.get('firebase_token')?.value;

    if (!token) {
        // Redirect to login, preserving the intended destination
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('from', pathname);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    // Apply to all routes except static files and API routes
    matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
};
