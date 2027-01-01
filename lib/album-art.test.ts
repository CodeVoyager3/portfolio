import { describe, expect, it, vi } from 'vitest'

vi.mock('next/cache', () => ({ unstable_cache: (load: unknown) => load }))
import { pickArt } from '@/lib/album-art'

const art = (name: string) => `https://covers.example/${name}.jpg`

// Shapes and names taken from real Deezer and Apple results.
describe('pickArt', () => {
    it('skips a first result by someone else', () => {
        const found = pickArt({ title: 'Ye', artist: 'Burna Boy' }, [
            { title: 'Hello', artist: 'No Limit', art: art('wrong') },
            { title: 'Ye', artist: 'Burna Boy', art: art('outside') },
        ])
        expect(found).toBe(art('outside'))
    })

    it('matches through punctuation, case and several artists', () => {
        const found = pickArt({ title: 'Blood, Sweat & Tears', artist: 'Tkandz, PROD YSHI' }, [
            { title: 'Blood Sweat & Tears', artist: 'BTS', art: art('bts') },
            { title: 'Blood, Sweat & Tears', artist: 'TKANDZ & prod yshi', art: art('tkandz') },
        ])
        expect(found).toBe(art('tkandz'))
    })

    it('uses the length to choose between versions', () => {
        const found = pickArt({ title: 'Kesariya', artist: 'Arijit Singh', durationMs: 268000 }, [
            { title: 'Kesariya (Lost Frequencies Remix)', artist: 'Pritam, Arijit Singh & Lost Frequencies', durationMs: 257000, art: art('remix') },
            { title: 'Kesariya (From "Brahmastra")', artist: 'Pritam, Arijit Singh & Amitabh Bhattacharya', durationMs: 268000, art: art('original') },
        ])
        expect(found).toBe(art('original'))
    })

    it('matches Hindi titles and never matches on an empty one', () => {
        expect(pickArt({ title: 'केसरिया', artist: 'Arijit Singh' }, [{ title: 'केसरिया', artist: 'Arijit Singh', art: art('hindi') }])).toBe(art('hindi'))
        expect(pickArt({ title: '???', artist: 'A' }, [{ title: '!!!', artist: 'A', art: art('x') }])).toBeUndefined()
    })

    it('shows nothing rather than a wrong cover', () => {
        expect(pickArt({ title: 'Ye', artist: 'Burna Boy' }, [{ title: 'Last Last', artist: 'Burna Boy', art: art('x') }])).toBeUndefined()
    })
})
