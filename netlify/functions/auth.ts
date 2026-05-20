function base64UrlDecode(input: string): string {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const b64 = (input + pad).replace(/-/g, '+').replace(/_/g, '/');
  return atob(b64);
}

function extractJwt(req: Request): string | null {
  const auth = req.headers.get('authorization');
  if (auth && /^bearer\s+/i.test(auth)) return auth.replace(/^bearer\s+/i, '').trim();
  const cookie = req.headers.get('cookie');
  if (cookie) {
    const m = cookie.match(/(?:^|;\s*)nf_jwt=([^;]+)/);
    if (m) return decodeURIComponent(m[1]);
  }
  return null;
}

export async function getAuthUserId(req: Request): Promise<string | null> {
  const token = extractJwt(req);
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    if (payload.exp && Date.now() / 1000 > payload.exp) return null;
    return payload.sub || null;
  } catch {
    return null;
  }
}

export function unauthorized() {
  return Response.json({ error: 'Unauthorized' }, { status: 401 });
}

export function corsHeaders(origin?: string | null) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  };
}

export function corsResponse(origin?: string | null) {
  return new Response(null, { status: 204, headers: corsHeaders(origin) });
}
