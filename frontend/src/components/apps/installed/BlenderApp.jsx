import { useState, useRef, useEffect } from "react";
import { Move, RotateCw, Maximize, Eye, Box, Layers, Sun } from "lucide-react";

const CUBE_FACES = [
  { transform: "translateZ(40px)", color: "#4a90d9" },
  { transform: "rotateY(180deg) translateZ(40px)", color: "#3a7bc8" },
  { transform: "rotateY(-90deg) translateZ(40px)", color: "#5ba0e9" },
  { transform: "rotateY(90deg) translateZ(40px)", color: "#2a6bb8" },
  { transform: "rotateX(90deg) translateZ(40px)", color: "#6cb0f9" },
  { transform: "rotateX(-90deg) translateZ(40px)", color: "#1a5ba8" },
];

export default function BlenderApp() {
  const [rotX, setRotX] = useState(25);
  const [rotY, setRotY] = useState(45);
  const [zoom, setZoom] = useState(1);
  const [activeTool, setActiveTool] = useState("rotate");
  const [dragging, setDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 });
  const [frame, setFrame] = useState(1);
  const [totalFrames] = useState(250);

  const handleMouseDown = (e) => {
    setDragging(true);
    setLastMouse({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastMouse.x;
    const dy = e.clientY - lastMouse.y;
    setRotY((r) => r + dx * 0.5);
    setRotX((r) => Math.max(-90, Math.min(90, r - dy * 0.5)));
    setLastMouse({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => setDragging(false);
  const handleWheel = (e) => setZoom((z) => Math.max(0.3, Math.min(3, z + (e.deltaY > 0 ? -0.1 : 0.1))));

  const tools = [
    { id: "move", icon: Move, label: "Grab" },
    { id: "rotate", icon: RotateCw, label: "Rotate" },
    { id: "scale", icon: Maximize, label: "Scale" },
  ];

  return (
    <div className="flex flex-col h-full w-full" style={{ background: "#303030" }} data-testid="blender-app">
      <div className="flex items-center gap-1 px-2 py-1 text-xs" style={{ background: "#2d2d2d", borderBottom: "1px solid #444" }}>
        <span className="text-white/60 px-2">File</span>
        <span className="text-white/60 px-2">Edit</span>
        <span className="text-white/60 px-2">Render</span>
        <span className="text-white/60 px-2">Window</span>
        <div className="flex-1" />
        <span className="text-white/40">Layout</span>
      </div>
      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-col gap-1 p-1 border-r border-white/10" style={{ width: 40, background: "#2d2d2d" }}>
          {tools.map((t) => (
            <button key={t.id} title={t.label} onClick={() => setActiveTool(t.id)}
              className={`p-2 rounded ${activeTool === t.id ? "bg-[#3584e4] text-white" : "text-white/50 hover:bg-white/10"}`}
              data-testid={`blender-tool-${t.id}`}>
              <t.icon size={14} />
            </button>
          ))}
          <div className="flex-1" />
          <button className="p-2 rounded text-white/50 hover:bg-white/10" title="Viewport"><Eye size={14} /></button>
        </div>
        <div className="flex-1 relative overflow-hidden cursor-grab" style={{ background: "#3a3a3a", perspective: "800px" }}
          onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onWheel={handleWheel}
          data-testid="blender-viewport">
          <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: "600px" }}>
            <div style={{ transformStyle: "preserve-3d", transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${zoom})`, transition: dragging ? "none" : "transform 0.15s" }}>
              {CUBE_FACES.map((face, i) => (
                <div key={i} style={{ position: "absolute", width: 80, height: 80, left: -40, top: -40, background: face.color, border: "1px solid rgba(255,255,255,0.3)", transform: face.transform, opacity: 0.85 }} />
              ))}
            </div>
          </div>
          <div className="absolute top-2 left-2 text-[10px] text-white/30 flex flex-col gap-1">
            <span>Viewport Shading: Solid</span>
            <span>Objects: 3 | Verts: 8 | Faces: 6</span>
          </div>
          <div className="absolute top-2 right-2 flex flex-col gap-1">
            {["X", "Y", "Z"].map((a, i) => (
              <div key={a} className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full" style={{ background: ["#e01b24", "#26a269", "#3584e4"][i] }} />
                <span className="text-[9px] text-white/40">{a}</span>
              </div>
            ))}
          </div>
          <div className="absolute bottom-2 left-2 text-[10px] text-white/30">Drag to orbit | Scroll to zoom</div>
        </div>
        <div className="w-52 border-l border-white/10 text-xs overflow-y-auto" style={{ background: "#2d2d2d" }}>
          <div className="p-2 border-b border-white/10 flex items-center gap-2 text-white/50"><Layers size={12} />Scene</div>
          <div className="p-2 space-y-1">
            {["Camera", "Cube", "Light"].map((o) => (
              <div key={o} className="flex items-center gap-2 px-2 py-1 rounded text-white/70 hover:bg-white/5 cursor-pointer">
                {o === "Cube" ? <Box size={11} /> : o === "Light" ? <Sun size={11} /> : <Eye size={11} />}
                <span>{o}</span>
              </div>
            ))}
          </div>
          <div className="p-2 border-t border-white/10 text-white/40">
            <div className="mb-1">Transform</div>
            <div className="space-y-1 text-[10px]">
              <div>Location: 0, 0, 0</div>
              <div>Rotation: {rotX.toFixed(0)}, {rotY.toFixed(0)}, 0</div>
              <div>Scale: {zoom.toFixed(2)}, {zoom.toFixed(2)}, {zoom.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center px-2 py-1 border-t border-white/10 text-[10px] text-white/40" style={{ background: "#2d2d2d" }}>
        <span>Frame: </span>
        <input type="range" min={1} max={totalFrames} value={frame} onChange={(e) => setFrame(Number(e.target.value))} className="w-full mx-2 h-1 accent-[#3584e4]" data-testid="blender-timeline" />
        <span>{frame}/{totalFrames}</span>
      </div>
    </div>
  );
}
