import { useState } from "react";
import { ArrowLeft, ArrowRight, RotateCw, Home, Search } from "lucide-react";

export default function WebBrowser() {
  const [url, setUrl] = useState("https://www.wikipedia.org");
  const [inputUrl, setInputUrl] = useState("https://www.wikipedia.org");
  const [history, setHistory] = useState(["https://www.wikipedia.org"]);
  const [histIdx, setHistIdx] = useState(0);

  const navigate = (newUrl) => {
    let finalUrl = newUrl;
    if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
      if (finalUrl.includes(".")) {
        finalUrl = "https://" + finalUrl;
      } else {
        finalUrl = `https://www.google.com/search?igu=1&q=${encodeURIComponent(finalUrl)}`;
      }
    }
    setUrl(finalUrl);
    setInputUrl(finalUrl);
    const newHistory = [...history.slice(0, histIdx + 1), finalUrl];
    setHistory(newHistory);
    setHistIdx(newHistory.length - 1);
  };

  const goBack = () => {
    if (histIdx > 0) {
      const newIdx = histIdx - 1;
      setHistIdx(newIdx);
      setUrl(history[newIdx]);
      setInputUrl(history[newIdx]);
    }
  };

  const goForward = () => {
    if (histIdx < history.length - 1) {
      const newIdx = histIdx + 1;
      setHistIdx(newIdx);
      setUrl(history[newIdx]);
      setInputUrl(history[newIdx]);
    }
  };

  return (
    <div className="web-browser" data-testid="web-browser-app">
      <div className="browser-toolbar">
        <button className="browser-nav-btn" onClick={goBack} data-testid="browser-back">
          <ArrowLeft size={16} />
        </button>
        <button className="browser-nav-btn" onClick={goForward} data-testid="browser-forward">
          <ArrowRight size={16} />
        </button>
        <button className="browser-nav-btn" onClick={() => navigate(url)} data-testid="browser-refresh">
          <RotateCw size={14} />
        </button>
        <button
          className="browser-nav-btn"
          onClick={() => navigate("https://www.wikipedia.org")}
          data-testid="browser-home"
        >
          <Home size={14} />
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate(inputUrl);
          }}
          style={{ flex: 1, display: "flex" }}
        >
          <input
            className="browser-url-bar"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="Search or enter URL"
            data-testid="browser-url-input"
          />
        </form>
      </div>
      <iframe
        src={url}
        className="browser-iframe"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        title="Browser"
        data-testid="browser-iframe"
      />
    </div>
  );
}
