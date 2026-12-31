import { NextRequest, NextResponse, userAgent } from 'next/server';
import { addVisitor, readVisitors } from '@/lib/visitors';

export const dynamic = 'force-dynamic';

const COOKIE = 'visited';

/**
 * Counts a browser once. Skips crawlers, requests from other sites, and any
 * deployment that is not production, so previews never move the number.
 */
export async function POST(req: NextRequest) {
    const seen = req.cookies.has(COOKIE);
    const { alreadyCounted = false } = await req.json().catch(() => ({}));
    // Vercel names the environment. Without that name, any public production build counts.
    const isLive = process.env.VERCEL_ENV
        ? process.env.VERCEL_ENV === 'production'
        : process.env.NODE_ENV === 'production' && !/^(localhost|127\.)/.test(req.nextUrl.hostname);
    const sameSite = req.headers.get('sec-fetch-site') === 'same-origin';
    const eligible = isLive && sameSite && !userAgent(req).isBot;

    try {
        const isNew = eligible && !seen && !alreadyCounted;
        const count = isNew ? await addVisitor() : await readVisitors();
        const res = NextResponse.json({ count });
        if (eligible && !seen) {
            res.cookies.set(COOKIE, '1', {
                httpOnly: true,
                secure: true,
                sameSite: 'lax',
                path: '/api/visitors',
                maxAge: 60 * 60 * 24 * 365,
            });
        }
        return res;
    } catch (error) {
        console.error('Visitor count failed:', error);
        return NextResponse.json({ error: 'Visitor count unavailable' }, { status: 503 });
    }
}
