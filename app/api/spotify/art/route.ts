import { NextRequest, NextResponse } from 'next/server';
import { findArt } from '@/lib/listenbrainz';
import { isSpotifyTrack } from '@/lib/live-song';

const LONGEST = 200;

/** The cover for one song. Shared between visitors, so each song is looked up about once a day. */
export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams;
  const title = query.get('title')?.trim() ?? '';
  const artist = query.get('artist')?.trim() ?? '';
  const track = query.get('track');
  if (!title || title.length > LONGEST || artist.length > LONGEST) {
    return NextResponse.json({ error: 'A song title is required' }, { status: 400 });
  }

  const art = await findArt(
    { title, artist, durationMs: Number(query.get('ms')) || undefined },
    isSpotifyTrack(track) ? track! : undefined
  );
  return NextResponse.json(
    { art: art ?? null },
    { headers: { 'Cache-Control': `public, max-age=0, s-maxage=${art ? 86400 : 60}` } }
  );
}
