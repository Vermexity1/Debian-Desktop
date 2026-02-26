import { useState } from "react";
import { ZoomIn, ZoomOut, RotateCw } from "lucide-react";

const SAMPLE_IMAGES = [
  { name: "Nature", url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800" },
  { name: "Mountains", url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800" },
  { name: "Ocean", url: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800" },
];

export default function ImageViewer() {
  const [currentImg, setCurrentImg] = useState(SAMPLE_IMAGES[0]);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [urlInput, setUrlInput] = useState("");

  const loadUrl = () => {
    if (urlInput.trim()) {
      setCurrentImg({ name: "Custom", url: urlInput.trim() });
      setZoom(1);
      setRotation(0);
    }
  };

  return (
    <div className="image-viewer" data-testid="image-viewer-app">
      <div className="iv-toolbar">
        <button
          className="browser-nav-btn"
          onClick={() => setZoom((z) => Math.min(z + 0.25, 3))}
          data-testid="iv-zoom-in"
        >
          <ZoomIn size={16} />
        </button>
        <button
          className="browser-nav-btn"
          onClick={() => setZoom((z) => Math.max(z - 0.25, 0.25))}
          data-testid="iv-zoom-out"
        >
          <ZoomOut size={16} />
        </button>
        <button
          className="browser-nav-btn"
          onClick={() => setRotation((r) => r + 90)}
          data-testid="iv-rotate"
        >
          <RotateCw size={16} />
        </button>
        <span style={{ fontSize: "0.75rem", color: "#9a9996", marginLeft: 8 }}>
          {Math.round(zoom * 100)}%
        </span>
        <div style={{ flex: 1 }} />
        {SAMPLE_IMAGES.map((img) => (
          <button
            key={img.name}
            className="browser-nav-btn"
            onClick={() => {
              setCurrentImg(img);
              setZoom(1);
              setRotation(0);
            }}
            style={{
              fontSize: "0.7rem",
              padding: "4px 8px",
              color: currentImg.name === img.name ? "#3584e4" : undefined,
            }}
            data-testid={`iv-sample-${img.name}`}
          >
            {img.name}
          </button>
        ))}
      </div>
      <div className="iv-content">
        {currentImg ? (
          <img
            src={currentImg.url}
            alt={currentImg.name}
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              transition: "transform 0.2s ease",
            }}
            data-testid="iv-image"
          />
        ) : (
          <div className="iv-placeholder">No image loaded</div>
        )}
      </div>
      <div style={{ display: "flex", padding: "4px 10px", gap: 6, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <input
          className="browser-url-bar"
          style={{ flex: 1 }}
          placeholder="Enter image URL..."
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadUrl()}
          data-testid="iv-url-input"
        />
        <button className="browser-nav-btn" onClick={loadUrl} data-testid="iv-load-url">
          Load
        </button>
      </div>
    </div>
  );
}
