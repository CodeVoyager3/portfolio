import type { SpotifyTrackResponse } from '@/app/api/spotify/route';

/** ListenBrainz's format, and how it becomes the Spotify row. Shared by the server and the page. */
export interface Listen {
  track_metadata: {
    track_name?: string;
    artist_name?: string;
    release_name?: string;
    additional_info?: { origin_url?: string; spotify_id?: string; duration_ms?: number };
    mbid_mapping?: { caa_id?: number; caa_release_mbid?: string };
  };
}

export interface LiveSong {
  title: string;
  artist: string;
  album?: string;
  durationMs?: number;
  songUrl: string;
  /** The exact track, when the song came with a Spotify link. */
  spotifyUrl?: string;
}

const SPOTIFY_TRACK = 'https://open.spotify.com/track/';
export const isSpotifyTrack = (url?: string | null) => Boolean(url?.startsWith(SPOTIFY_TRACK));

export function toSong(listen?: Listen | null): LiveSong | null {
  const { track_name: title, artist_name: artist = '', release_name: album, additional_info: info } = listen?.track_metadata ?? {};
  if (!title) return null;
  const spotifyUrl = [info?.origin_url, info?.spotify_id].find(isSpotifyTrack);
  return {
    title,
    artist,
    album,
    durationMs: info?.duration_ms,
    spotifyUrl,
    songUrl: spotifyUrl ?? `https://open.spotify.com/search/${encodeURIComponent(`${title} ${artist}`.trim())}`,
  };
}

export const songKey = (song: { title?: string; artist?: string }) => `${song.title}\n${song.artist}`;

/**
 * Asks ListenBrainz from the visitor's browser, which it allows for any site.
 * Null means nothing is playing. Throws when there was no usable answer.
 */
export async function readLive(url: string): Promise<LiveSong | null> {
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
  const data = await res.json();
  if (!res.ok || !data?.payload) throw new Error('ListenBrainz sent no data');
  return toSong(data.payload.listens?.[0]);
}

export function artUrl({ title, artist, durationMs, spotifyUrl }: LiveSong) {
  const query = new URLSearchParams({ title, artist });
  if (durationMs) query.set('ms', String(durationMs));
  if (spotifyUrl) query.set('track', spotifyUrl);
  return `/api/spotify/art?${query}`;
}

/**
 * What the row shows. `live` is the browser's own answer: a song, null for
 * nothing playing, or undefined when there is none and the server decides.
 */
export function pickTrack(
  server: SpotifyTrackResponse | null,
  live: LiveSong | null | undefined,
  lastLive: LiveSong | null,
  art: Record<string, string>
): SpotifyTrackResponse | null {
  if (live === undefined) return server;
  const song = live ?? lastLive;
  if (!song) return server && { ...server, isPlaying: false };
  const sameAsServer = server?.title && songKey(server as LiveSong) === songKey(song);
  return {
    ...song,
    isPlaying: Boolean(live),
    isRecentlyPlayed: !live,
    albumImageUrl: art[songKey(song)] ?? (sameAsServer ? server.albumImageUrl : undefined),
    configured: true,
  };
}
