import { useState, useEffect, useRef } from "react";
import { Play, Pause, SkipBack, SkipForward, Volume2, Repeat, Shuffle, ListMusic, Film } from "lucide-react";

const PLAYLIST = [
  { title: "Ambient Dreams", artist: "SynthWave", duration: 234, album: "Digital Horizons" },
  { title: "Midnight Drive", artist: "RetroFuture", duration: 198, album: "Neon City" },
  { title: "Ocean Breeze", artist: "ChillZone", duration: 312, album: "Summer Vibes" },
  { title: "Electric Pulse", artist: "BeatMaker", duration: 176, album: "Studio Sessions" },
  { title: "Starlight Serenade", artist: "CosmicDJ", duration: 265, album: "Galaxy Mix" },
];

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function VLCApp() {
  const [playing, setPlaying] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [position, setPosition] = useState(0);
  const [volume, setVolume] = useState(75);
  const [showPlaylist, setShowPlaylist] = useState(true);
  const timerRef = useRef(null);

  const track = PLAYLIST[currentIdx];

  useEffect(() => {
    if (playing) {
      timerRef.current = setInterval(() => {
        setPosition((p) => {
          if (p >= track.duration) { next(); return 0; }
          return p + 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [playing, currentIdx]);

  const next = () => { setCurrentIdx((i) => (i + 1) % PLAYLIST.length); setPosition(0); };
  const prev = () => { setCurrentIdx((i) => (i - 1 + PLAYLIST.length) % PLAYLIST.length); setPosition(0); };
  const selectTrack = (i) => { setCurrentIdx(i); setPosition(0); setPlaying(true); };

  return (
    <div className="flex flex-col h-full w-full" style={{ background: "#1e1e1e" }} data-testid="vlc-app">
      <div className="flex-1 flex">
        <div className="flex-1 flex flex-col items-center justify-center p-6" style={{ background: playing ? "#0f0f0f" : "#1a1a1a" }}>
          <Film size={80} className="text-white/10 mb-6" />
          <div className="text-center">
            <div className="text-lg font-bold text-white" data-testid="vlc-track-title">{track.title}</div>
            <div className="text-sm text-white/50 mt-1">{track.artist} - {track.album}</div>
          </div>
          {playing && (
            <div className="flex gap-1 mt-4">
              {Array.from({ length: 20 }, (_, i) => (
                <div key={i} className="w-1 rounded-full bg-[#ff8800]" style={{ height: 8 + Math.random() * 24, opacity: 0.5 + Math.random() * 0.5, transition: "height 0.3s" }} />
              ))}
            </div>
          )}
        </div>
        {showPlaylist && (
          <div className="w-64 border-l border-white/10 overflow-y-auto" style={{ background: "#242424" }}>
            <div className="px-3 py-2 text-xs font-bold text-white/50 border-b border-white/10 flex items-center gap-2"><ListMusic size={13} />Playlist</div>
            {PLAYLIST.map((t, i) => (
              <button key={i} onClick={() => selectTrack(i)}
                className={`w-full text-left px-3 py-2 text-xs border-b border-white/5 transition-colors ${i === currentIdx ? "bg-[#ff8800]/15 text-[#ff8800]" : "text-white/70 hover:bg-white/5"}`}
                data-testid={`vlc-track-${i}`}>
                <div className="font-medium truncate">{t.title}</div>
                <div className="text-[10px] opacity-60">{t.artist} - {fmt(t.duration)}</div>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="border-t border-white/10" style={{ background: "#303030" }}>
        <div className="px-4 pt-2 flex items-center gap-2">
          <span className="text-[10px] text-white/50 w-10 text-right">{fmt(position)}</span>
          <input type="range" min={0} max={track.duration} value={position} onChange={(e) => setPosition(Number(e.target.value))}
            className="flex-1 h-1 accent-[#ff8800]" data-testid="vlc-seek" />
          <span className="text-[10px] text-white/50 w-10">{fmt(track.duration)}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-3">
            <button className="text-white/60 hover:text-white" data-testid="vlc-shuffle"><Shuffle size={14} /></button>
            <button className="text-white/60 hover:text-white" onClick={prev} data-testid="vlc-prev"><SkipBack size={16} /></button>
            <button className="w-8 h-8 rounded-full bg-[#ff8800] flex items-center justify-center text-white" onClick={() => setPlaying(!playing)} data-testid="vlc-play">
              {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
            </button>
            <button className="text-white/60 hover:text-white" onClick={next} data-testid="vlc-next"><SkipForward size={16} /></button>
            <button className="text-white/60 hover:text-white" data-testid="vlc-repeat"><Repeat size={14} /></button>
          </div>
          <div className="flex items-center gap-2">
            <Volume2 size={14} className="text-white/50" />
            <input type="range" min={0} max={100} value={volume} onChange={(e) => setVolume(Number(e.target.value))}
              className="w-20 h-1 accent-[#ff8800]" data-testid="vlc-volume" />
            <button className="text-white/50 hover:text-white text-xs" onClick={() => setShowPlaylist(!showPlaylist)} data-testid="vlc-toggle-playlist">
              <ListMusic size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
