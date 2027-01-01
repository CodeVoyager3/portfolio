import { unstable_cache } from 'next/cache';

/**
 * Finds a cover by song name, for songs that arrive without a Spotify link
 * (phone and desktop scrobblers send only names). Both searches are free and
 * need no key. Their first result is often another song, so a cover counts
 * only when artist and title match.
 */
export interface Song {
  title: string;
  artist: string;
  durationMs?: number;
}

interface Candidate extends Song {
  art?: string;
}

const TIMEOUT = 4000;
const DAY = 60 * 60 * 24;

/** Letters and digits of any script, without accents, case or "(From ...)" notes. */
const plain = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[([].*?[)\]]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '');

const artistsOf = (artist: string) => artist.split(/,|&|\bfeat\.?\b|\bft\.?\b/i).map(plain).filter(Boolean);

export function pickArt(song: Song, candidates: Candidate[]): string | undefined {
  const title = plain(song.title);
  const artists = artistsOf(song.artist);
  const gap = (c: Candidate) => (song.durationMs && c.durationMs ? Math.abs(song.durationMs - c.durationMs) : Infinity);

  return candidates
    .filter((c) => c.art?.startsWith('https://') && title && plain(c.title) === title)
    .filter((c) => artistsOf(c.artist).some((name) => artists.includes(name)))
    .sort((a, b) => (gap(a) === gap(b) ? 0 : gap(a) - gap(b)))[0]?.art;
}

async function getJson(url: string) {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
  if (!res.ok) throw new Error(`${new URL(url).hostname} answered ${res.status}`);
  return res.json();
}

async function searchDeezer({ title, artist }: Song): Promise<Candidate[]> {
  const quoted = (text: string) => `"${text.replaceAll('"', '')}"`;
  const query = `artist:${quoted(artist.split(',')[0])} track:${quoted(title)}`;
  const data = await getJson(`https://api.deezer.com/search?limit=10&q=${encodeURIComponent(query)}`);
  return (data?.data ?? []).map((t: { title: string; duration: number; artist: { name: string }; album: { cover_medium?: string } }) => ({
    title: t.title,
    artist: t.artist.name,
    durationMs: t.duration * 1000,
    art: t.album.cover_medium,
  }));
}

async function searchApple({ title, artist }: Song): Promise<Candidate[]> {
  const term = `${title} ${artist.split(',')[0]}`;
  const data = await getJson(`https://itunes.apple.com/search?media=music&entity=song&limit=10&term=${encodeURIComponent(term)}`);
  return (data?.results ?? []).map((t: { trackName: string; artistName: string; trackTimeMillis?: number; artworkUrl100?: string }) => ({
    title: t.trackName,
    artist: t.artistName,
    durationMs: t.trackTimeMillis,
    art: t.artworkUrl100?.replace('100x100', '250x250'),
  }));
}

/** One search per song per day. Throws when a source failed, so that is not remembered. */
const search = unstable_cache(
  async (title: string, artist: string, durationMs?: number): Promise<string | null> => {
    const song = { title, artist, durationMs };
    let failure: unknown;
    for (const source of [searchDeezer, searchApple]) {
      try {
        const art = pickArt(song, await source(song));
        if (art) return art;
      } catch (err) {
        failure = err;
      }
    }
    if (failure) throw failure;
    return null;
  },
  ['album-art'],
  { revalidate: DAY }
);

/** Art is optional, so a failed search is simply no art. */
export async function findArtByName({ title, artist, durationMs }: Song): Promise<string | undefined> {
  if (!title || !artist) return undefined;
  return (await search(title, artist, durationMs).catch(() => null)) ?? undefined;
}
