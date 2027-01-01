import { describe, expect, it } from 'vitest'
import type { SpotifyTrackResponse } from '@/app/api/spotify/route'
import { pickTrack, songKey, toSong } from '@/lib/live-song'

// As sent by Pano Scrobbler: names only.
const live = toSong({ track_metadata: { track_name: 'Confession', artist_name: 'Babyboy AV', additional_info: { duration_ms: 188629 } } })!
const server: SpotifyTrackResponse = { isPlaying: false, title: 'Old', artist: 'Someone', albumImageUrl: 'old.jpg', configured: true }

describe('pickTrack', () => {
    it('shows the live song over an out of date server answer, before its cover is found', () => {
        expect(pickTrack(server, live, live, {})).toMatchObject({ isPlaying: true, title: 'Confession', albumImageUrl: undefined })
        expect(pickTrack(server, live, live, { [songKey(live)]: 'new.jpg' })?.albumImageUrl).toBe('new.jpg')
    })

    it('turns the live song into the last played one when it stops', () => {
        expect(pickTrack(server, null, live, {})).toMatchObject({ isPlaying: false, isRecentlyPlayed: true, title: 'Confession' })
    })

    it('does not claim a song is playing when the browser sees nothing playing', () => {
        expect(pickTrack({ ...server, isPlaying: true }, null, null, {})).toMatchObject({ isPlaying: false, title: 'Old' })
    })

    it('leaves it to the server when the live source does not answer', () => {
        expect(pickTrack(server, undefined, live, {})).toBe(server)
    })
})
