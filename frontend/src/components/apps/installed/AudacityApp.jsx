import { useState, useRef, useEffect, useMemo } from "react";
import { Play, Pause, Square, Mic, Volume2, Scissors, ZoomIn, ZoomOut } from "lucide-react";

function generateWaveform(length) {
  const data = [];
  for (let i = 0; i < length; i++) {
    const base = Math.sin(i * 0.02) * 0.3;
    const detail = Math.sin(i * 0.1) * 0.15 + Math.sin(i * 0.05) * 0.2;
    const noise = (Math.random() - 0.5) * 0.1;
    data.push(Math.max(-1, Math.min(1, base + detail + noise)));
  }
  return data;
}

export default function AudacityApp() {
  const canvasRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [recording, setRecording] = useState(false);
  const waveform = useMemo(() => generateWaveform(2000), []);
  const [tracks] = useState([
    { name: "Audio Track 1", waveform, muted: false, solo: false, volume: 80 },
    { name: "Audio Track 2", waveform: generateWaveform(2000), muted: false, solo: false, volume: 65 },
  ]);
  const timerRef = useRef(null);
  const duration = 45.0;

  useEffect(() => {
    if (playing) {
      timerRef.current = setInterval(() => {
        setCursor((c) => (c >= duration ? 0 : c + 0.05));
      }, 50);
    } else { clearInterval(timerRef.current); }
    return () => clearInterval(timerRef.current);
  }, [playing]);

  const drawWaveform = (canvas, data, color, cursorPos) => {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.beginPath(); ctx.moveTo(0, height / 2); ctx.lineTo(width, height / 2); ctx.stroke();
    const samplesPerPixel = Math.max(1, Math.floor(data.length / (width * zoom)));
    ctx.fillStyle = color;
    for (let x = 0; x < width; x++) {
      const idx = Math.floor(x * samplesPerPixel / zoom);
      if (idx >= data.length) break;
      const val = data[idx];
      const h = Math.abs(val) * height * 0.4;
      ctx.fillRect(x, height / 2 - h, 1, h * 2);
    }
    const cX = (cursorPos / duration) * width;
    ctx.strokeStyle = "#e01b24";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cX, 0); ctx.lineTo(cX, height); ctx.stroke();
  };

  useEffect(() => {
    tracks.forEach((track, i) => {
      const canvas = document.getElementById(`aud-canvas-${i}`);
      drawWaveform(canvas, track.waveform, i === 0 ? "#3584e4" : "#26a269", cursor);
    });
  }, [cursor, zoom, tracks]);

  const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;

  return (
    <div className="flex flex-col h-full w-full" style={{ background: "#2d2d2d" }} data-testid="audacity-app">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-white/10" style={{ background: "#353535" }}>
        <button onClick={() => { setCursor(0); setPlaying(false); }} className="p-1.5 rounded hover:bg-white/10 text-white/60" data-testid="aud-stop"><Square size={14} /></button>
        <button onClick={() => setPlaying(!playing)} className={`p-1.5 rounded ${playing ? "bg-[#3584e4] text-white" : "hover:bg-white/10 text-white/60"}`} data-testid="aud-play">
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
        <button onClick={() => setRecording(!recording)} className={`p-1.5 rounded ${recording ? "bg-[#e01b24] text-white" : "hover:bg-white/10 text-white/60"}`} data-testid="aud-record"><Mic size={14} /></button>
        <div className="w-px h-5 bg-white/10 mx-1" />
        <button onClick={() => setZoom((z) => Math.min(z + 0.3, 4))} className="p-1 rounded hover:bg-white/10 text-white/60" data-testid="aud-zoom-in"><ZoomIn size={14} /></button>
        <button onClick={() => setZoom((z) => Math.max(z - 0.3, 0.5))} className="p-1 rounded hover:bg-white/10 text-white/60" data-testid="aud-zoom-out"><ZoomOut size={14} /></button>
        <div className="flex-1" />
        <span className="text-xs text-white/40 font-mono" data-testid="aud-time">{fmt(cursor)} / {fmt(duration)}</span>
      </div>
      <div className="flex-1 overflow-y-auto">
        {tracks.map((track, i) => (
          <div key={i} className="flex border-b border-white/10">
            <div className="w-36 p-2 border-r border-white/10 flex flex-col gap-1 text-[10px]" style={{ background: "#303030" }}>
              <span className="text-white/80 font-medium">{track.name}</span>
              <div className="flex gap-2">
                <button className={`px-1.5 py-0.5 rounded text-[9px] ${track.muted ? "bg-red-500/30 text-red-300" : "bg-white/10 text-white/50"}`}>M</button>
                <button className={`px-1.5 py-0.5 rounded text-[9px] ${track.solo ? "bg-yellow-500/30 text-yellow-300" : "bg-white/10 text-white/50"}`}>S</button>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <Volume2 size={10} className="text-white/40" />
                <input type="range" min={0} max={100} value={track.volume} readOnly className="w-full h-0.5 accent-[#3584e4]" />
              </div>
            </div>
            <div className="flex-1 relative" style={{ minHeight: 80 }}>
              <canvas id={`aud-canvas-${i}`} width={700} height={80} className="w-full h-full" data-testid={`aud-canvas-${i}`} />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between px-3 py-1 text-[10px] border-t border-white/10" style={{ background: "#353535", color: "#9a9996" }}>
        <span>Sample Rate: 44100 Hz</span>
        <span>Selection: {fmt(cursor)}</span>
        <span>Zoom: {(zoom * 100).toFixed(0)}%</span>
      </div>
    </div>
  );
}
