// ═══════════════════════════════════════════════════════════════
//  IAI API Worker — api.iai.one
//  Intelligence · Artistry · International
//  Stack: Cloudflare Workers + D1 + KV + R2 + Claude AI
// ═══════════════════════════════════════════════════════════════

import { json, handleOptions } from './lib/cors'
import { handleHealth }      from './routes/health'
import { handleAdmin }       from './routes/admin'
import { handleVerify }      from './routes/verify'
import { handleUsers }       from './routes/users'
import { handlePosts }       from './routes/posts'
import { handleLessons }     from './routes/lessons'
import { handleCourses }     from './routes/courses'
import { handleMarketplace } from './routes/marketplace'
import { handleReviews }     from './routes/reviews'
import { handleCopyright }   from './routes/copyright'
import { handlePayment }     from './routes/payment'
import { handleMedia }       from './routes/media'
import { handleIpfs }        from './routes/ipfs'
import type { Bindings } from './types'

export default {
  async fetch(request: Request, env: Bindings): Promise<Response> {
    const url    = new URL(request.url)
    const path   = url.pathname
    const method = request.method
    const origin = request.headers.get('Origin')

    // ── CORS preflight ────────────────────────────────────
    const preflight = handleOptions(request, env.ALLOWED_ORIGINS ?? '*')
    if (preflight) return preflight

    // ── Health check (no secrets / D1 / KV / R2) ───────────
    if (path === '/' || path === '/health') {
      return handleHealth(request, env)
    }

    // ── Route dispatcher ──────────────────────────────────
    try {
      if (path.startsWith('/v1/admin'))       return handleAdmin(request, env, path)
      if (path.startsWith('/v1/verify'))      return handleVerify(request, env, path)
      if (path.startsWith('/v1/users'))       return handleUsers(request, env, path)
      if (path.startsWith('/v1/posts'))       return handlePosts(request, env, path)
      if (path.startsWith('/v1/lessons'))     return handleLessons(request, env, path)
      if (path.startsWith('/v1/courses'))     return handleCourses(request, env, path)
      if (path.startsWith('/v1/marketplace')) return handleMarketplace(request, env, path)
      if (path.startsWith('/v1/reviews'))     return handleReviews(request, env, path)
      if (path.startsWith('/v1/copyright'))   return handleCopyright(request, env, path)
      if (path.startsWith('/v1/payment'))     return handlePayment(request, env, path)
      if (path.startsWith('/v1/media'))       return handleMedia(request, env, path)
      if (path.startsWith('/v1/ipfs'))        return handleIpfs(request, env, path)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Internal server error'
      console.error('[IAI API]', method, path, msg)
      return json({ ok: false, error: msg }, 500, origin, env.ALLOWED_ORIGINS)
    }

    return json({ ok: false, error: 'Not found', path }, 404, origin, env.ALLOWED_ORIGINS)
  },
}
