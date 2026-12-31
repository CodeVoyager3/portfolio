"use client"

import { FaSpotify } from "react-icons/fa6"
import { SpotifyEqualizer } from "@/components/spotify-equalizer"
import { useSpotify } from "@/hooks/use-spotify"

const row = "flex h-14 items-center gap-3 border-t border-line px-4 sm:px-6"

/** One ruled row: what is playing, what played last, or that nothing is on. */
export function NowPlaying() {
    const { data, isPlaying, isLoading } = useSpotify()

    if (!data?.title) {
        return (
            <div className={`${row} text-[0.8125rem] text-muted-foreground`}>
                <span className="flex size-8 items-center justify-center rounded-md border border-line">
                    <FaSpotify className="size-4" aria-hidden="true" />
                </span>
                {isLoading ? "Checking Spotify" : "Nothing playing on Spotify right now"}
            </div>
        )
    }

    return (
        <a
            href={data.songUrl || "https://open.spotify.com"}
            target="_blank"
            rel="noopener noreferrer"
            className={`${row} group transition-colors hover:bg-secondary/60`}
        >
            {data.albumImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- album art from Spotify or Last.fm
                <img src={data.albumImageUrl} alt="" className="size-8 shrink-0 rounded-md border border-line object-cover" />
            ) : (
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-line">
                    <FaSpotify className="size-4 text-[#1DB954]" aria-hidden="true" />
                </span>
            )}
            <span className="min-w-0 grow">
                <span className="block truncate text-[0.8125rem] leading-[1.125rem] font-medium">{data.title}</span>
                <span className="block truncate text-xs leading-4 text-muted-foreground">{data.artist}</span>
            </span>
            <span className="flex shrink-0 items-center gap-2 font-mono text-xs text-muted-foreground">
                {isPlaying && <SpotifyEqualizer isPlaying size="sm" />}
                {isPlaying ? "Listening now" : "Last played"}
                <FaSpotify className="size-4 transition-colors group-hover:text-[#1DB954] max-sm:hidden" aria-hidden="true" />
            </span>
        </a>
    )
}
