import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

const { addVisitor, readVisitors } = vi.hoisted(() => ({ addVisitor: vi.fn(), readVisitors: vi.fn() }))
vi.mock('@/lib/visitors', () => ({ addVisitor, readVisitors }))

import { POST } from './route'

const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'

function visit({ headers = {}, body = {} }: { headers?: Record<string, string>; body?: object } = {}) {
    return POST(
        new NextRequest('https://example.com/api/visitors', {
            method: 'POST',
            headers: { 'user-agent': CHROME, 'sec-fetch-site': 'same-origin', ...headers },
            body: JSON.stringify(body),
        })
    )
}

describe('POST /api/visitors', () => {
    beforeEach(() => {
        vi.stubEnv('VERCEL_ENV', 'production')
        addVisitor.mockReset().mockResolvedValue(101)
        readVisitors.mockReset().mockResolvedValue(100)
    })
    afterEach(() => vi.unstubAllEnvs())

    it('counts a new browser and remembers it', async () => {
        const res = await visit()
        expect(await res.json()).toEqual({ count: 101 })
        expect(res.cookies.get('visited')?.value).toBe('1')
    })

    it('does not count a browser with the cookie', async () => {
        const res = await visit({ headers: { cookie: 'visited=1' } })
        expect(await res.json()).toEqual({ count: 100 })
        expect(addVisitor).not.toHaveBeenCalled()
    })

    it('does not recount browsers from the old counter, but remembers them', async () => {
        const res = await visit({ body: { alreadyCounted: true } })
        expect(addVisitor).not.toHaveBeenCalled()
        expect(res.cookies.get('visited')?.value).toBe('1')
    })

    it.each([
        ['crawlers', { headers: { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' } }],
        ['other sites', { headers: { 'sec-fetch-site': 'cross-site' } }],
    ])('ignores %s', async (_, request) => {
        const res = await visit(request)
        expect(addVisitor).not.toHaveBeenCalled()
        expect(res.cookies.get('visited')).toBeUndefined()
    })

    it('never counts on a preview deployment', async () => {
        vi.stubEnv('VERCEL_ENV', 'preview')
        await visit()
        expect(addVisitor).not.toHaveBeenCalled()
    })

    it('answers 503 when the database is down', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        addVisitor.mockRejectedValue(new Error('down'))
        expect((await visit()).status).toBe(503)
    })
})
