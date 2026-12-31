import { afterEach, describe, expect, it, vi } from 'vitest'

const spotifyKeys = { SPOTIFY_CLIENT_ID: 'id', SPOTIFY_CLIENT_SECRET: 'secret', SPOTIFY_REFRESH_TOKEN: 'token' }

async function get(env: Record<string, string>, answers: (url: string) => Response) {
    vi.resetModules()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    for (const key of ['LASTFM_API_KEY', 'LASTFM_USERNAME', ...Object.keys(spotifyKeys)]) vi.stubEnv(key, env[key] ?? '')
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
        expect(body.problem).toBe('Not set on this deployment: LASTFM_API_KEY')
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
})
