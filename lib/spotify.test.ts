import { afterEach, describe, expect, it, vi } from 'vitest'

async function lastFm(track: object) {
    vi.resetModules()
    vi.stubEnv('LASTFM_API_KEY', 'key')
    vi.stubEnv('LASTFM_USERNAME', 'someone')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ recenttracks: { track: [track] } }))))
    return (await import('@/lib/spotify')).getLastFmNowPlaying()
}
const track = (art: string) => ({
    name: 'Song',
    artist: { '#text': 'Artist' },
    url: 'https://www.last.fm/music/Artist/_/Song',
    image: [{ size: 'extralarge', '#text': art }],
})

describe('getLastFmNowPlaying', () => {
    afterEach(() => {
        vi.unstubAllEnvs()
        vi.unstubAllGlobals()
    })

    it('tells a playing track from the last one played', async () => {
        const art = 'https://lastfm.freetls.fastly.net/i/u/300x300/abc.png'
        expect(await lastFm({ ...track(art), '@attr': { nowplaying: 'true' } })).toMatchObject({ isPlaying: true, title: 'Song', artist: 'Artist', albumImageUrl: art })
        expect(await lastFm(track(art))).toMatchObject({ isPlaying: false, isRecentlyPlayed: true })
    })

    it('passes on why Last.fm refused, even with a 200 status', async () => {
        vi.resetModules()
        vi.stubEnv('LASTFM_API_KEY', ' key\n')
        vi.stubEnv('LASTFM_USERNAME', 'someone ')
        const request = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: 17, message: 'Login: User required to be logged in' })))
        vi.stubGlobal('fetch', request)
        const { getLastFmNowPlaying } = await import('@/lib/spotify')
        await expect(getLastFmNowPlaying()).rejects.toThrow('Last.fm error 17: Login: User required to be logged in')
        expect(request.mock.calls[0][0]).toContain('user=someone&api_key=key&')
    })

    it('opens the song in Spotify, not on Last.fm', async () => {
        expect((await lastFm(track('')))?.songUrl).toBe('https://open.spotify.com/search/Song%20Artist')
    })

    it('drops the grey star Last.fm sends when it has no art', async () => {
        const star = 'https://lastfm.freetls.fastly.net/i/u/300x300/2a96cbd8b46e442fc41c2b86b821562f.png'
        expect((await lastFm(track(star)))?.albumImageUrl).toBe('')
    })
})
