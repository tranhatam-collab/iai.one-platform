/**
 * Minimal /health smoke — Node + vitest, no secrets, no CF bindings.
 */
import { describe, it, expect } from 'vitest'
import { handleHealth } from '../src/routes/health'

const mockEnv = { IAI_ENV: 'test', ALLOWED_ORIGINS: '*' }

describe('GET /health smoke', () => {
  it('returns 200 ok without secrets or bindings', async () => {
    const res = handleHealth(new Request('http://localhost/health'), mockEnv)
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toMatch(/application\/json/)

    const body = await res.json() as {
      status: string
      version: string
      env: string
      name: string
      ts: string
      routes: string[]
    }

    expect(body.status).toBe('ok')
    expect(body.version).toBe('1.0.0')
    expect(body.env).toBe('test')
    expect(body.name).toContain('IAI API')
    expect(typeof body.ts).toBe('string')
    expect(Array.isArray(body.routes)).toBe(true)
    expect(body.routes.length).toBeGreaterThan(0)
  })

  it('defaults env to unknown when IAI_ENV omitted', async () => {
    const res = handleHealth(new Request('http://localhost/'), { ALLOWED_ORIGINS: '*' })
    const body = await res.json() as { status: string; env: string }
    expect(body.status).toBe('ok')
    expect(body.env).toBe('unknown')
  })
})
