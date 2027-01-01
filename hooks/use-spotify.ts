"use client";

import { useEffect, useState } from "react";
import type { SpotifyTrackResponse } from "@/app/api/spotify/route";
import { artUrl, pickTrack, readLive, songKey, type LiveSong } from "@/lib/live-song";

const LIVE_EVERY = 4000;
/** The server is asked often only while it has no song yet or the live source is silent. */
const SERVER_EVERY = 30000;
const SERVER_ALONE_EVERY = 6000;

/** Runs now, then again after each finish, and at once when the tab comes back. Paused in the background. */
function poll(task: () => Promise<number>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;
  let stopped = false;
  const run = async () => {
    if (running || stopped || document.visibilityState !== "visible") return;
    running = true;
    clearTimeout(timer);
    const wait = await task();
    running = false;
    if (!stopped) timer = setTimeout(run, wait);
  };
  run();
  document.addEventListener("visibilitychange", run);
  return () => {
    stopped = true;
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", run);
  };
}

/**
 * The live song comes straight from ListenBrainz to the page. The server gives
 * the first answer, the last played song and the covers, and takes over when
 * the live source does not answer.
 */
export function useSpotify() {
  const [server, setServer] = useState<SpotifyTrackResponse | null>(null);
  const [live, setLive] = useState<LiveSong | null | undefined>(undefined);
  const [lastLive, setLastLive] = useState<LiveSong | null>(null);
  const [art, setArt] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const liveUrl = server?.liveUrl;
  const liveWorks = live !== undefined;

  useEffect(
    () =>
      poll(async () => {
        let hasSong = false;
        try {
          const res = await fetch("/api/spotify", { cache: "no-store" });
          const next: SpotifyTrackResponse = await res.json();
          hasSong = Boolean(next.title);
          // A failed lookup must not wipe the song already on screen.
          if (res.ok) setServer((now) => (next.problem && !next.title && now?.title ? { ...now, isPlaying: false } : next));
        } catch {
          // Keep what is shown and try again.
        }
        setIsLoading(false);
        return liveWorks && hasSong ? SERVER_EVERY : SERVER_ALONE_EVERY;
      }),
    [liveWorks]
  );

  useEffect(() => {
    if (!liveUrl) return;
    return poll(async () => {
      try {
        const song = await readLive(liveUrl);
        setLive((now) => (now && song && songKey(now) === songKey(song) ? now : song));
        if (song) setLastLive((now) => (now && songKey(now) === songKey(song) ? now : song));
      } catch {
        setLive(undefined);
      }
      return LIVE_EVERY;
    });
  }, [liveUrl]);

  // The name shows at once. Its cover follows.
  useEffect(() => {
    if (!live) return;
    let current = true;
    fetch(artUrl(live))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (current && data?.art) setArt((now) => ({ ...now, [songKey(live)]: data.art }));
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [live]);

  const data = pickTrack(server, live, lastLive, art);
  return { data, isPlaying: Boolean(data?.isPlaying), isLoading };
}
