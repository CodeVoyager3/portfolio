import { unstable_cache } from 'next/cache';
import { findArtByName, type Song } from '@/lib/album-art';
import { toSong, type Listen } from '@/lib/live-song';

/**
 * Free source for live Spotify listening. ListenBrainz watches the connected
 * Spotify account, and a public profile can be read without a key.
 */
const username = process.env.LISTENBRAINZ_USERNAME?.trim();
const token = process.env.LISTENBRAINZ_TOKEN?.trim();
const API = 'https://api.listenbrainz.org/1/user';
const TIMEOUT = 5000;

export const isListenBrainzConfigured = Boolean(username);

/** Where a visitor's browser can read the live song for itself. */
export const liveUrl = username ? `${API}/${encodeURIComponent(username)}/playing-now` : undefined;

const BROWSER_CHECK = 'ListenBrainz sent a browser check instead of data';
const headers: Record<string, string> = { Accept: 'application/json', 'User-Agent': 'now-playing-widget/1.0' };
// Optional. Identifies the requests as coming from the account's owner.
if (token) headers.Authorization = `Token ${token}`;

/** Throws with ListenBrainz's own explanation, so /api/spotify can report it. */
async function firstListen(path: string, retry = true): Promise<Listen | undefined> {
  const res = await fetch(`${API}/${encodeURIComponent(username!)}/${path}`, {
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`ListenBrainz error ${res.status}: ${data?.error ?? 'no details'}`);
  // Now and then it answers a server with an HTML page and a 200 status. The
  // next request usually gets data, so ask once more, then give up.
  if (!data?.payload) {
    if (!retry) throw new Error(BROWSER_CHECK);
    await new Promise((done) => setTimeout(done, 400));
    return firstListen(path, false);
  }
  return data.payload.listens?.[0];
}

/**
 * Cached across visitors and server restarts. When a refresh fails, the cache
 * keeps the previous answer, so the row does not go blank.
 */
const lastListen = unstable_cache(
  async () => (await firstListen('listens?count=1')) ?? null,
  ['listenbrainz-last-listen', username ?? ''],
  { revalidate: 30 }
);

/** Album art: Spotify's public embed data, the Cover Art Archive, then a search by name. */
export async function findArt(song: Song, spotifyUrl?: string, mapping?: Listen['track_metadata']['mbid_mapping']) {
  if (spotifyUrl) {
    try {
      const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`, {
        signal: AbortSignal.timeout(TIMEOUT),
      });
      const art = res.ok ? (await res.json())?.thumbnail_url : undefined;
      if (typeof art === 'string') return art;
    } catch {
      // Art is optional. Try the next source.
    }
  }
  return mapping?.caa_id && mapping.caa_release_mbid
    ? `https://coverartarchive.org/release/${mapping.caa_release_mbid}/${mapping.caa_id}-250.jpg`
    : findArtByName(song);
}

export async function getListenBrainzTrack() {
  if (!isListenBrainzConfigured) return null;

  // The live song is a bonus. If that lookup fails or comes back without a
  // name, show the last song rather than an empty row, and say what went wrong.
  let problem: string | undefined;
  let playing = await firstListen('playing-now').catch((err) => {
    problem = err instanceof Error ? err.message : 'ListenBrainz playing-now failed';
    return undefined;
  });
  if (playing && !toSong(playing)) {
    problem = 'ListenBrainz sent a playing song without a name';
    playing = undefined;
  }
  const listen = playing ?? (await lastListen());
  const song = toSong(listen);
  if (!listen || !song) {
    if (problem) throw new Error(problem);
    return null;
  }

  const { spotifyUrl, ...shown } = song;
  return {
    ...shown,
    isPlaying: Boolean(playing),
    isRecentlyPlayed: !playing,
    albumImageUrl: await findArt(song, spotifyUrl, listen.track_metadata.mbid_mapping),
    problem,
  };
}
