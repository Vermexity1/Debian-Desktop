import { useState } from "react";
import { ArrowLeft, ArrowRight, RotateCw, Home, Star, Lock } from "lucide-react";

const BOOKMARKS = [
  { name: "Wikipedia", url: "https://www.wikipedia.org" },
  { name: "Debian", url: "https://www.debian.org" },
  { name: "Reddit", url: "https://www.reddit.com" },
  { name: "GitHub", url: "https://github.com" },
];

export default function FirefoxApp() {
  const [url, setUrl] = useState("https://www.wikipedia.org");
  const [inputUrl, setInputUrl] = useState("https://www.wikipedia.org");
  const [history, setHistory] = useState(["https://www.wikipedia.org"]);
  const [histIdx, setHistIdx] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [tabs, setTabs] = useState([{ title: "Wikipedia", url: "https://www.wikipedia.org" }]);

  const navigate = (newUrl) => {
    let finalUrl = newUrl;
    if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
      finalUrl = finalUrl.includes(".") ? "https://" + finalUrl : `https://www.google.com/search?igu=1&q=${encodeURIComponent(finalUrl)}`;
    }
    setUrl(finalUrl);
    setInputUrl(finalUrl);
    const newHist = [...history.slice(0, histIdx + 1), finalUrl];
    setHistory(newHist);
    setHistIdx(newHist.length - 1);
    const updated = [...tabs];
    updated[activeTab] = { ...updated[activeTab], url: finalUrl, title: finalUrl.replace(/https?:\/\/(www\.)?/, "").split("/")[0] };
    setTabs(updated);
  };

  const goBack = () => { if (histIdx > 0) { setHistIdx(histIdx - 1); setUrl(history[histIdx - 1]); setInputUrl(history[histIdx - 1]); } };
  const goForward = () => { if (histIdx < history.length - 1) { setHistIdx(histIdx + 1); setUrl(history[histIdx + 1]); setInputUrl(history[histIdx + 1]); } };

  const addTab = () => {
    setTabs([...tabs, { title: "New Tab", url: "about:blank" }]);
    setActiveTab(tabs.length);
    setUrl("about:blank");
    setInputUrl("");
  };

  const closeTab = (i) => {
    if (tabs.length === 1) return;
    const updated = tabs.filter((_, idx) => idx !== i);
    setTabs(updated);
    const newIdx = Math.min(activeTab, updated.length - 1);
    setActiveTab(newIdx);
    setUrl(updated[newIdx].url);
    setInputUrl(updated[newIdx].url);
  };

  return (
    <div className="flex flex-col h-full w-full" style={{ background: "#1e1e1e" }} data-testid="firefox-app">
      <div className="flex items-center gap-1 px-2 pt-1" style={{ background: "#2b2a33", minHeight: 32 }}>
        {tabs.map((tab, i) => (
          <div key={i} className={`flex items-center gap-1 px-3 py-1 rounded-t text-xs cursor-pointer max-w-[160px] truncate ${i === activeTab ? "bg-[#42414d] text-white" : "text-white/60 hover:bg-[#38373f]"}`}
            onClick={() => { setActiveTab(i); setUrl(tab.url); setInputUrl(tab.url); }} data-testid={`firefox-tab-${i}`}>
            <span className="truncate">{tab.title}</span>
            <button className="ml-1 hover:text-white/90 text-[10px]" onClick={(e) => { e.stopPropagation(); closeTab(i); }}>x</button>
          </div>
        ))}
        <button className="text-white/50 hover:text-white px-2 text-sm" onClick={addTab} data-testid="firefox-new-tab">+</button>
      </div>
      <div className="flex items-center gap-2 px-2 py-1" style={{ background: "#2b2a33", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <button className="browser-nav-btn" onClick={goBack} data-testid="firefox-back"><ArrowLeft size={15} /></button>
        <button className="browser-nav-btn" onClick={goForward} data-testid="firefox-forward"><ArrowRight size={15} /></button>
        <button className="browser-nav-btn" onClick={() => navigate(url)} data-testid="firefox-reload"><RotateCw size={13} /></button>
        <form onSubmit={(e) => { e.preventDefault(); navigate(inputUrl); }} className="flex-1 flex items-center" style={{ background: "#42414d", borderRadius: 6, padding: "4px 10px" }}>
          <Lock size={12} className="mr-2 text-green-400" />
          <input className="flex-1 bg-transparent border-none text-white text-xs outline-none" value={inputUrl} onChange={(e) => setInputUrl(e.target.value)} data-testid="firefox-url" />
        </form>
        <button className="browser-nav-btn" data-testid="firefox-bookmark"><Star size={14} /></button>
      </div>
      <div className="flex items-center gap-3 px-3 py-1 text-xs" style={{ background: "#2b2a33", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        {BOOKMARKS.map((b) => (
          <button key={b.name} className="text-white/60 hover:text-white transition-colors" onClick={() => navigate(b.url)} data-testid={`firefox-bm-${b.name}`}>{b.name}</button>
        ))}
      </div>
      <iframe src={url} className="flex-1 border-none bg-white" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" title="Firefox" data-testid="firefox-iframe" />
    </div>
  );
}
