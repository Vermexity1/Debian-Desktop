import { useState, useEffect } from "react";
import { Plus, Pause, Play, Trash2, ArrowDown, ArrowUp, Settings } from "lucide-react";

const MOCK_TORRENTS = [
  { id: 1, name: "debian-12.4.0-amd64-netinst.iso", size: "628 MB", progress: 100, status: "Seeding", speed: "142 KB/s", seeds: 45, peers: 12, ratio: 2.4 },
  { id: 2, name: "libreoffice-7.5.4-linux-x86_64.deb", size: "312 MB", progress: 67, status: "Downloading", speed: "1.2 MB/s", seeds: 128, peers: 34, ratio: 0.0 },
  { id: 3, name: "blender-3.6.2-linux-x64.tar.xz", size: "210 MB", progress: 34, status: "Downloading", speed: "850 KB/s", seeds: 89, peers: 22, ratio: 0.0 },
  { id: 4, name: "firefox-115.0.tar.bz2", size: "68 MB", progress: 100, status: "Complete", speed: "-", seeds: 0, peers: 0, ratio: 1.8 },
];

export default function TransmissionApp() {
  const [torrents, setTorrents] = useState(MOCK_TORRENTS);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const interval = setInterval(() => {
      setTorrents((prev) => prev.map((t) => {
        if (t.status === "Downloading" && t.progress < 100) {
          const newProg = Math.min(100, t.progress + Math.random() * 0.5);
          return { ...t, progress: newProg, status: newProg >= 100 ? "Complete" : "Downloading", speed: newProg >= 100 ? "-" : `${(Math.random() * 2).toFixed(1)} MB/s` };
        }
        if (t.status === "Seeding") {
          return { ...t, ratio: Math.round((t.ratio + 0.01) * 100) / 100, speed: `${Math.floor(Math.random() * 300)} KB/s` };
        }
        return t;
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const addTorrent = () => {
    const name = prompt("Torrent name:", "new-download.tar.gz");
    if (!name) return;
    const size = `${Math.floor(Math.random() * 500 + 50)} MB`;
    setTorrents((prev) => [...prev, { id: Date.now(), name, size, progress: 0, status: "Downloading", speed: "0 KB/s", seeds: Math.floor(Math.random() * 100), peers: Math.floor(Math.random() * 50), ratio: 0 }]);
  };

  const togglePause = (id) => {
    setTorrents((prev) => prev.map((t) => {
      if (t.id !== id) return t;
      if (t.status === "Paused") return { ...t, status: t.progress >= 100 ? "Seeding" : "Downloading" };
      if (t.status === "Downloading" || t.status === "Seeding") return { ...t, status: "Paused", speed: "-" };
      return t;
    }));
  };

  const removeTorrent = (id) => {
    setTorrents((prev) => prev.filter((t) => t.id !== id));
    if (selected === id) setSelected(null);
  };

  const filtered = filter === "all" ? torrents : torrents.filter((t) => {
    if (filter === "downloading") return t.status === "Downloading";
    if (filter === "seeding") return t.status === "Seeding";
    if (filter === "complete") return t.status === "Complete" || t.progress >= 100;
    if (filter === "paused") return t.status === "Paused";
    return true;
  });

  const totalDown = torrents.filter((t) => t.status === "Downloading").reduce((acc, t) => acc + parseFloat(t.speed) || 0, 0);
  const totalUp = torrents.filter((t) => t.status === "Seeding").reduce((acc, t) => acc + parseFloat(t.speed) || 0, 0);

  return (
    <div className="flex flex-col h-full w-full" style={{ background: "#1e1e1e" }} data-testid="transmission-app">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-white/10" style={{ background: "#303030" }}>
        <button onClick={addTorrent} className="flex items-center gap-1 px-2 py-1 rounded text-xs text-white bg-[#3584e4] hover:bg-[#1c71d8]" data-testid="tr-add"><Plus size={13} />Add</button>
        {selected && (
          <>
            <button onClick={() => togglePause(selected)} className="p-1.5 rounded text-white/60 hover:bg-white/10" data-testid="tr-pause">
              {torrents.find((t) => t.id === selected)?.status === "Paused" ? <Play size={14} /> : <Pause size={14} />}
            </button>
            <button onClick={() => removeTorrent(selected)} className="p-1.5 rounded text-white/60 hover:bg-white/10 hover:text-red-400" data-testid="tr-remove"><Trash2 size={14} /></button>
          </>
        )}
        <div className="flex-1" />
        <div className="flex items-center gap-3 text-[10px] text-white/50">
          <span className="flex items-center gap-1"><ArrowDown size={10} className="text-green-400" />{totalDown.toFixed(1)} MB/s</span>
          <span className="flex items-center gap-1"><ArrowUp size={10} className="text-blue-400" />{totalUp.toFixed(1)} KB/s</span>
        </div>
      </div>
      <div className="flex items-center gap-1 px-2 py-1 border-b border-white/10 text-[10px]" style={{ background: "#282828" }}>
        {["all", "downloading", "seeding", "complete", "paused"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-2 py-0.5 rounded capitalize ${filter === f ? "bg-white/10 text-white" : "text-white/40 hover:text-white/60"}`}
            data-testid={`tr-filter-${f}`}>{f}</button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 && <div className="p-6 text-center text-xs text-white/40">No torrents</div>}
        {filtered.map((t) => (
          <div key={t.id} onClick={() => setSelected(t.id)}
            className={`px-3 py-2.5 border-b border-white/5 cursor-pointer transition-colors ${selected === t.id ? "bg-white/[0.07]" : "hover:bg-white/[0.03]"}`}
            data-testid={`tr-torrent-${t.id}`}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-white/90 font-medium truncate flex-1">{t.name}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded ml-2 ${t.status === "Seeding" ? "bg-green-500/20 text-green-400" : t.status === "Downloading" ? "bg-blue-500/20 text-blue-400" : t.status === "Paused" ? "bg-yellow-500/20 text-yellow-400" : "bg-white/10 text-white/50"}`}>
                {t.status}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/10 mb-1">
              <div className={`h-full rounded-full transition-all duration-500 ${t.progress >= 100 ? "bg-green-500" : "bg-[#3584e4]"}`} style={{ width: `${Math.min(100, t.progress)}%` }} />
            </div>
            <div className="flex items-center justify-between text-[10px] text-white/40">
              <span>{t.progress.toFixed(1)}% of {t.size}</span>
              <span>{t.speed !== "-" ? t.speed : ""} | Seeds: {t.seeds} | Peers: {t.peers} | Ratio: {t.ratio}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between px-3 py-1 text-[9px] border-t border-white/10" style={{ background: "#282828", color: "#9a9996" }}>
        <span>{torrents.length} transfers</span>
        <span>Transmission 4.0.4</span>
      </div>
    </div>
  );
}
