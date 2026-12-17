import { defineMiddleware } from 'astro:middleware';
import { getBetterAuth } from './lib/betterAuth';
import { requireNewsroomAuth } from './lib/newsroomAuth';
import { ADMIN_BASE_PATH } from './lib/adminBase';

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, origin, search } = context.url;

  if (pathname === '/admin' || pathname === '/admin/') {
    return context.redirect(ADMIN_BASE_PATH, 302);
  }

  if (pathname === '/_emdash/api/auth/logout') {
    let signOutCookies: string[] = [];
    try {
      const auth = getBetterAuth(origin);
      const signOutRes = await auth.api.signOut({
        headers: context.request.headers,
        asResponse: true,
      });
      signOutCookies = signOutRes.headers.getSetCookie?.() ?? [];
    } catch {
      // ignore
    }
    const response = await next();
    if (signOutCookies.length > 0) {
      const headers = new Headers(response.headers);
      for (const cookie of signOutCookies) {
        headers.append('set-cookie', cookie);
      }
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }
    return response;
  }

  const isDashboardAlias = pathname === '/dashboard' || pathname.startsWith('/dashboard/');

  if (pathname.startsWith('/_emdash/admin') || pathname.startsWith('/newsroom') || isDashboardAlias) {
    try {
      const auth = await requireNewsroomAuth(context.request);
      if (!auth?.email) {
        const nextUrl = encodeURIComponent(pathname + search);
        return context.redirect(`/sign-in?next=${nextUrl}`);
      }
    } catch {
      return context.redirect(`/sign-in?next=${encodeURIComponent(pathname)}`);
    }
  }

  if (isDashboardAlias) {
    const subPath = pathname.slice('/dashboard'.length);
    return context.rewrite(`/newsroom${subPath}${search}`);
  }

  const response = await next();

  if (pathname.startsWith('/_emdash/admin') && response.status === 401) {
    return context.redirect(`/sign-in?next=${encodeURIComponent(pathname + context.url.search)}`);
  }

  const isPrivateRoute =
    pathname.startsWith('/newsroom') ||
    isDashboardAlias ||
    pathname.startsWith('/_emdash') ||
    pathname.startsWith('/api/') ||
    pathname === '/sign-in' ||
    pathname === '/forgot-password' ||
    pathname === '/reset-password' ||
    pathname.startsWith('/admin');

  if (
    context.request.method === 'GET' &&
    response.status === 200 &&
    !response.headers.has('cache-control')
  ) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      const cookieHeader = context.request.headers.get('cookie') || '';
      const hasSession = cookieHeader.includes('better-auth');
      const headers = new Headers(response.headers);
      if (isPrivateRoute || hasSession) {
        headers.set('Cache-Control', 'private, no-store');
      } else {
        headers.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      }
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }
  }

  return response;
});
