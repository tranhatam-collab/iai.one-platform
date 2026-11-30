// ═══════════════════════════════════════════════════════════════
//  GET /  ·  GET /health — no secrets, no bindings required
// ═══════════════════════════════════════════════════════════════

import { json } from '../lib/cors'

/** Env slice sufficient for the health route (no secrets / D1 / KV / R2). */
export type HealthEnv = {
  IAI_ENV?: string
  ALLOWED_ORIGINS?: string
}

export function handleHealth(request: Request, env: HealthEnv): Response {
  const origin = request.headers.get('Origin')
  return json({
    name:    'IAI API — Intelligence · Artistry · International',
    version: '1.0.0',
    status:  'ok',
    env:     env.IAI_ENV ?? 'unknown',
    ts:      new Date().toISOString(),
    routes: [
      'POST /v1/users/register',
      'POST /v1/users/login',
      'GET  /v1/users/me',
      'GET  /v1/posts',
      'POST /v1/posts',
      'POST /v1/verify/post',
      'POST /v1/verify/claim',
      'GET  /v1/lessons',
      'POST /v1/lessons/generate',
      'POST /v1/media/upload',
      'POST /v1/ipfs/pin',
    ],
  }, 200, origin, env.ALLOWED_ORIGINS ?? '*')
}
