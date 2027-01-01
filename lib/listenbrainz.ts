/**
 * Free source for live Spotify listening. ListenBrainz watches the connected
 * Spotify account, and a public profile can be read without a key.
 */
const username = process.env.LISTENBRAINZ_USERNAME?.trim();
const API = 'https://api.listenbrainz.org/1/user';
const TIMEOUT = 5000;

export const isListenBrainzConfigured = Boolean(username);

interface Listen {
  track_metadata: {
    track_name: string;
    artist_name?: string;
    release_name?: string;
    additional_info?: { origin_url?: string; spotify_id?: string; duration_ms?: number };
    mbid_mapping?: { caa_id?: number; caa_release_mbid?: string };
  };
}

/** Throws with ListenBrainz's own explanation, so /api/spotify can report it. */
async function firstListen(path: string): Promise<Listen | undefined> {
  const res = await fetch(`${API}/${encodeURIComponent(username!)}/${path}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`ListenBrainz error ${res.status}: ${data?.error ?? 'no details'}`);
  return data?.payload?.listens?.[0];
}

const isSpotifyTrack = (url?: string) => Boolean(url?.startsWith('https://open.spotify.com/track/'));

/** Album art: Spotify's public embed data, then the Cover Art Archive. */
async function findArt(spotifyUrl: string | undefined, mapping: Listen['track_metadata']['mbid_mapping']) {
  if (spotifyUrl) {
    try {
      const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`, {
        signal: AbortSignal.timeout(TIMEOUT),
      });
      const art = res.ok ? (await res.json())?.thumbnail_url : undefined;
      if (typeof art === 'string') return art;
    } catch {
      // Art is optional. Fall through to the archive.
    }
  }
  return mapping?.caa_id && mapping.caa_release_mbid
    ? `https://coverartarchive.org/release/${mapping.caa_release_mbid}/${mapping.caa_id}-250.jpg`
    : undefined;
}

export async function getListenBrainzTrack() {
  if (!isListenBrainzConfigured) return null;

  const playing = await firstListen('playing-now');
  const listen = playing ?? (await firstListen('listens?count=1'));
  if (!listen) return null;

  const { track_name: title, artist_name: artist = '', release_name: album, additional_info: info, mbid_mapping } = listen.track_metadata;
  const spotifyUrl = [info?.origin_url, info?.spotify_id].find(isSpotifyTrack);

  return {
    isPlaying: Boolean(playing),
    isRecentlyPlayed: !playing,
    title,
    artist,
    album,
    albumImageUrl: await findArt(spotifyUrl, mbid_mapping),
    songUrl: spotifyUrl ?? `https://open.spotify.com/search/${encodeURIComponent(`${title} ${artist}`.trim())}`,
    durationMs: info?.duration_ms,
  };
}
