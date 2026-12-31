const client_id = process.env.SPOTIFY_CLIENT_ID;
const client_secret = process.env.SPOTIFY_CLIENT_SECRET;
const refresh_token = process.env.SPOTIFY_REFRESH_TOKEN;

// Trimmed: a space or line break pasted along with the value breaks the request.
const lastfm_api_key = process.env.LASTFM_API_KEY?.trim();
const lastfm_username = process.env.LASTFM_USERNAME?.trim();

const basic = client_id && client_secret 
  ? Buffer.from(`${client_id}:${client_secret}`).toString('base64') 
  : '';

const NOW_PLAYING_ENDPOINT = `https://api.spotify.com/v1/me/player/currently-playing`;
const RECENTLY_PLAYED_ENDPOINT = `https://api.spotify.com/v1/me/player/recently-played?limit=1`;
const TOKEN_ENDPOINT = `https://accounts.spotify.com/api/token`;

export const isSpotifyConfigured = Boolean(client_id && client_secret && refresh_token);
export const isLastFmConfigured = Boolean(lastfm_api_key && lastfm_username);
/** Names only, never values. */
export const missingLastFmSettings = [
  !lastfm_api_key && 'LASTFM_API_KEY',
  !lastfm_username && 'LASTFM_USERNAME',
].filter(Boolean);

/** Throws with Last.fm's own explanation, so /api/spotify can report it. */
export const getLastFmNowPlaying = async () => {
  if (!isLastFmConfigured) return null;

  const url = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(
    lastfm_username!
  )}&api_key=${lastfm_api_key}&format=json&limit=1`;

  const response = await fetch(url, { cache: 'no-store' });
  const data = await response.json().catch(() => null);
  // Last.fm explains refusals in the body, sometimes with a 200 status.
  if (!response.ok || data?.error) {
    throw new Error(`Last.fm error ${data?.error ?? response.status}: ${data?.message ?? 'no details'}`);
  }

  const tracks = data?.recenttracks?.track;
  const track = Array.isArray(tracks) ? tracks[0] : tracks;
  if (!track) return null;

  const isPlaying = track['@attr']?.nowplaying === 'true';
  const title = track.name;
  const artist = track.artist?.['#text'] || track.artist?.name || '';
  const album = track.album?.['#text'] || '';

  // Find the best quality image
  const images = track.image || [];
  const imageObj =
    images.find((img: { size: string }) => img.size === 'extralarge') ||
    images.find((img: { size: string }) => img.size === 'large') ||
    images[images.length - 1];
  // Last.fm sends a grey star when it has no art. Treat that as no art.
  const art: string = imageObj?.['#text'] || '';
  const albumImageUrl = art.includes('2a96cbd8b46e442fc41c2b86b821562f') ? '' : art;

  // Last.fm is only the free data source for Spotify listening, so the row
  // opens the song in Spotify. Last.fm has no Spotify track ID, hence a search.
  const songUrl = `https://open.spotify.com/search/${encodeURIComponent(`${title} ${artist}`.trim())}`;

  return {
    isPlaying,
    title,
    artist,
    album,
    albumImageUrl,
    songUrl,
    isRecentlyPlayed: !isPlaying,
    configured: true,
  };
};

export const getAccessToken = async () => {
  if (!isSpotifyConfigured) {
    return null;
  }

  try {
    const response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refresh_token!,
      }),
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('Spotify token fetch failed:', response.status, await response.text());
      return null;
    }

    const data = await response.json();
    return data.access_token as string;
  } catch (error) {
    console.error('Error fetching Spotify access token:', error);
    return null;
  }
};

export const getNowPlaying = async () => {
  const access_token = await getAccessToken();
  if (!access_token) return null;

  try {
    const response = await fetch(NOW_PLAYING_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
      cache: 'no-store',
    });

    return response;
  } catch (error) {
    console.error('Error fetching currently playing track:', error);
    return null;
  }
};

export const getRecentlyPlayed = async () => {
  const access_token = await getAccessToken();
  if (!access_token) return null;

  try {
    const response = await fetch(RECENTLY_PLAYED_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
      cache: 'no-store',
    });

    return response;
  } catch (error) {
    console.error('Error fetching recently played track:', error);
    return null;
  }
};
