import { afterEach, describe, expect, it, vi } from 'vitest'

// Stands in for Next's cache: remembers the last good answer and returns it if a refresh fails.
vi.mock('next/cache', () => ({
    unstable_cache: (load: () => Promise<unknown>) => {
        let kept: unknown
        return async () => {
            try {
                kept = await load()
            } catch (err) {
                if (kept === undefined) throw err
            }
            return kept
        }
    },
}))

const spotifyKeys = { SPOTIFY_CLIENT_ID: 'id', SPOTIFY_CLIENT_SECRET: 'secret', SPOTIFY_REFRESH_TOKEN: 'token' }

async function get(env: Record<string, string>, answers: (url: string) => Response) {
    vi.resetModules()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    for (const key of ['LISTENBRAINZ_USERNAME', 'LISTENBRAINZ_TOKEN', 'LASTFM_API_KEY', 'LASTFM_USERNAME', ...Object.keys(spotifyKeys)]) vi.stubEnv(key, env[key] ?? '')
    vi.stubGlobal('fetch', vi.fn(async (url: string) => answers(url)))
    const { GET } = await import('./route')
    return (await GET()).json()
}
const refused = () => new Response('{}', { status: 400 })

describe('GET /api/spotify', () => {
    afterEach(() => {
        vi.unstubAllEnvs()
        vi.unstubAllGlobals()
        vi.restoreAllMocks()
    })

    it('names the missing Last.fm settings, even when Spotify keys exist', async () => {
        const body = await get({ ...spotifyKeys, LASTFM_USERNAME: 'someone' }, refused)
        expect(body.title).toBeUndefined()
        expect(body.problem).toBe('Not set on this deployment: LISTENBRAINZ_USERNAME, or LASTFM_API_KEY')
    })

    it('reports why Last.fm refused', async () => {
        const body = await get({ ...spotifyKeys, LASTFM_API_KEY: 'bad', LASTFM_USERNAME: 'someone' }, (url) =>
            url.includes('audioscrobbler') ? new Response(JSON.stringify({ error: 10, message: 'Invalid API key' }), { status: 403 }) : refused()
        )
        expect(body.problem).toBe('Last.fm error 10: Invalid API key')
    })

    it('says nothing about problems when a track comes back', async () => {
        const track = { name: 'Song', artist: { '#text': 'Artist' }, '@attr': { nowplaying: 'true' } }
        const body = await get({ LASTFM_API_KEY: 'key', LASTFM_USERNAME: 'someone' }, () => new Response(JSON.stringify({ recenttracks: { track: [track] } })))
        expect(body).toMatchObject({ isPlaying: true, title: 'Song' })
        expect(body.problem).toBeUndefined()
    })

    describe('with ListenBrainz', () => {
        const url = 'https://open.spotify.com/track/abc'
        const listen = {
            track_metadata: {
                track_name: 'Song',
                artist_name: 'Artist',
                release_name: 'Album',
                additional_info: { origin_url: url, spotify_id: url, duration_ms: 123000 },
            },
        }
        const payload = (...listens: object[]) => new Response(JSON.stringify({ payload: { count: listens.length, listens } }))
        // Last.fm keys stay set, as they are on the live site today.
        const env = { ...spotifyKeys, LISTENBRAINZ_USERNAME: ' someone ', LASTFM_API_KEY: 'key', LASTFM_USERNAME: 'someone' }

        it('shows what is playing, with the exact Spotify link and art', async () => {
            const body = await get(env, (u) =>
                u.includes('/oembed') ? new Response(JSON.stringify({ thumbnail_url: 'https://i.scdn.co/image/x' })) : payload(listen)
            )
            expect(body).toMatchObject({ isPlaying: true, title: 'Song', artist: 'Artist', songUrl: url, albumImageUrl: 'https://i.scdn.co/image/x' })
            const asked = vi.mocked(fetch).mock.calls.map(([u]) => String(u))
            expect(asked[0]).toBe('https://api.listenbrainz.org/1/user/someone/playing-now')
            expect(asked.some((u) => u.includes('audioscrobbler'))).toBe(false)
        })

        it('falls back to the last song, and survives missing art', async () => {
            const body = await get(env, (u) => (u.includes('/oembed') ? refused() : u.includes('playing-now') ? payload() : payload(listen)))
            expect(body).toMatchObject({ isPlaying: false, isRecentlyPlayed: true, title: 'Song' })
            expect(body.albumImageUrl).toBeUndefined()
        })

        it.each([
            ['fails', () => new Response('{}', { status: 500 }), 'ListenBrainz error 500: no details'],
            ['has no name', () => payload({ track_metadata: { artist_name: 'Artist' } }), 'ListenBrainz sent a playing song without a name'],
        ])('keeps the last song when the live one %s', async (_, live, problem) => {
            const body = await get(env, (u) => (u.includes('/oembed') ? refused() : u.includes('playing-now') ? live() : payload(listen)))
            expect(body).toMatchObject({ isPlaying: false, title: 'Song', problem })
        })

        const browserCheck = () => new Response('<!DOCTYPE html><title>Verifying your browser</title>', { status: 200 })

        it('asks again when it gets a browser check', async () => {
            let first = true
            const body = await get(env, (u) => {
                if (u.includes('/oembed')) return refused()
                if (!first) return payload(listen)
                first = false
                return browserCheck()
            })
            expect(body).toMatchObject({ isPlaying: true, title: 'Song' })
            expect(body.problem).toBeUndefined()
        })

        it('keeps showing the last song while the browser check persists', async () => {
            let blocked = false
            await get(env, (u) => (blocked ? browserCheck() : u.includes('/oembed') ? refused() : u.includes('playing-now') ? payload() : payload(listen)))
            blocked = true
            const { GET } = await import('./route')
            expect(await (await GET()).json()).toMatchObject({
                isPlaying: false,
                isRecentlyPlayed: true,
                title: 'Song',
                problem: 'ListenBrainz sent a browser check instead of data',
            })
        })

        it('shares good answers between visitors, but never one with a problem', async () => {
            await get(env, (u) => (u.includes('/oembed') ? refused() : payload(listen)))
            const good = await (await import('./route')).GET()
            expect(good.headers.get('cache-control')).toContain('s-maxage=4')
            expect((await good.json()).liveUrl).toBe('https://api.listenbrainz.org/1/user/someone/playing-now')
            await get(env, (u) => (u.includes('playing-now') ? new Response('{}', { status: 500 }) : u.includes('/oembed') ? refused() : payload(listen)))
            const stale = await (await import('./route')).GET()
            expect(stale.headers.get('cache-control')).toBe('no-store')
        })

        it('never links anywhere but Spotify', async () => {
            const odd = { track_metadata: { track_name: 'Song', artist_name: 'Artist', additional_info: { origin_url: 'javascript:alert(1)' } } }
            const body = await get(env, () => payload(odd))
            expect(body.songUrl).toBe('https://open.spotify.com/search/Song%20Artist')
        })

        it('reports an unknown username', async () => {
            const body = await get(env, (u) =>
                u.includes('listenbrainz') ? new Response(JSON.stringify({ code: 404, error: 'Cannot find user: someone' }), { status: 404 }) : refused()
            )
            expect(body.problem).toBe('ListenBrainz error 404: Cannot find user: someone')
        })
    })
})
