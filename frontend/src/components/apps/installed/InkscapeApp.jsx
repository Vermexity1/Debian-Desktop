import { useState, useRef, useEffect, useCallback } from "react";
import { MousePointer, Square, Circle, Minus, Type, Pen } from "lucide-react";

export default function InkscapeApp() {
  const canvasRef = useRef(null);
  const [tool, setTool] = useState("select");
  const [shapes, setShapes] = useState([
    { type: "rect", x: 100, y: 80, w: 120, h: 80, fill: "#3584e4", stroke: "#1c71d8" },
    { type: "ellipse", cx: 350, cy: 150, rx: 60, ry: 40, fill: "#26a269", stroke: "#1a7a4a" },
    { type: "rect", x: 200, y: 200, w: 80, h: 100, fill: "#e01b24", stroke: "#c01c28" },
  ]);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [fillColor, setFillColor] = useState("#3584e4");
  const [strokeColor, setStrokeColor] = useState("#ffffff");
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [drawStart, setDrawStart] = useState(null);

  const getSVGPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleMouseDown = (e) => {
    const pos = getSVGPos(e);
    if (tool === "select") {
      const idx = shapes.findIndex((s) => {
        if (s.type === "rect") return pos.x >= s.x && pos.x <= s.x + s.w && pos.y >= s.y && pos.y <= s.y + s.h;
        if (s.type === "ellipse") return Math.pow((pos.x - s.cx) / s.rx, 2) + Math.pow((pos.y - s.cy) / s.ry, 2) <= 1;
        return false;
      });
      setSelectedIdx(idx >= 0 ? idx : null);
      if (idx >= 0) { setDragging(true); setDragStart(pos); }
    } else {
      setDrawStart(pos);
    }
  };

  const handleMouseMove = (e) => {
    if (dragging && selectedIdx !== null) {
      const pos = getSVGPos(e);
      const dx = pos.x - dragStart.x, dy = pos.y - dragStart.y;
      setShapes((prev) => prev.map((s, i) => {
        if (i !== selectedIdx) return s;
        if (s.type === "rect") return { ...s, x: s.x + dx, y: s.y + dy };
        if (s.type === "ellipse") return { ...s, cx: s.cx + dx, cy: s.cy + dy };
        return s;
      }));
      setDragStart(pos);
    }
  };

  const handleMouseUp = (e) => {
    if (drawStart && tool !== "select") {
      const pos = getSVGPos(e);
      const minW = Math.abs(pos.x - drawStart.x), minH = Math.abs(pos.y - drawStart.y);
      if (minW > 5 || minH > 5) {
        if (tool === "rect") {
          setShapes((prev) => [...prev, { type: "rect", x: Math.min(drawStart.x, pos.x), y: Math.min(drawStart.y, pos.y), w: minW || 40, h: minH || 40, fill: fillColor, stroke: strokeColor }]);
        } else if (tool === "ellipse") {
          setShapes((prev) => [...prev, { type: "ellipse", cx: (drawStart.x + pos.x) / 2, cy: (drawStart.y + pos.y) / 2, rx: minW / 2 || 30, ry: minH / 2 || 30, fill: fillColor, stroke: strokeColor }]);
        }
      }
    }
    setDragging(false);
    setDrawStart(null);
  };

  const deleteSelected = () => {
    if (selectedIdx !== null) {
      setShapes((prev) => prev.filter((_, i) => i !== selectedIdx));
      setSelectedIdx(null);
    }
  };

  const TOOLS = [
    { id: "select", icon: MousePointer, label: "Select" },
    { id: "rect", icon: Square, label: "Rectangle" },
    { id: "ellipse", icon: Circle, label: "Ellipse" },
  ];

  return (
    <div className="flex h-full w-full" style={{ background: "#2d2d2d" }} data-testid="inkscape-app">
      <div className="flex flex-col gap-1 p-2 border-r border-white/10" style={{ width: 44, background: "#242424" }}>
        {TOOLS.map((t) => (
          <button key={t.id} onClick={() => setTool(t.id)} title={t.label}
            className={`p-2 rounded ${tool === t.id ? "bg-[#3584e4] text-white" : "text-white/60 hover:bg-white/10"}`}
            data-testid={`inkscape-tool-${t.id}`}>
            <t.icon size={15} />
          </button>
        ))}
        <div className="mt-3 flex flex-col items-center gap-2">
          <div className="text-[8px] text-white/40">Fill</div>
          <input type="color" value={fillColor} onChange={(e) => setFillColor(e.target.value)} className="w-6 h-6 rounded border-none cursor-pointer" data-testid="inkscape-fill" />
          <div className="text-[8px] text-white/40">Stroke</div>
          <input type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} className="w-6 h-6 rounded border-none cursor-pointer" data-testid="inkscape-stroke" />
        </div>
        {selectedIdx !== null && (
          <button onClick={deleteSelected} className="mt-2 text-[9px] text-red-400 hover:text-red-300 p-1" data-testid="inkscape-delete">Del</button>
        )}
      </div>
      <div className="flex-1 overflow-auto flex items-center justify-center" style={{ background: "#3a3a3a" }}>
        <svg ref={canvasRef} width={600} height={400} className="shadow-lg cursor-crosshair" style={{ background: "white" }}
          onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}
          data-testid="inkscape-canvas">
          {shapes.map((s, i) => {
            if (s.type === "rect") return <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill={s.fill} stroke={i === selectedIdx ? "#000" : s.stroke} strokeWidth={i === selectedIdx ? 2 : 1} strokeDasharray={i === selectedIdx ? "4" : "none"} />;
            if (s.type === "ellipse") return <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={s.fill} stroke={i === selectedIdx ? "#000" : s.stroke} strokeWidth={i === selectedIdx ? 2 : 1} strokeDasharray={i === selectedIdx ? "4" : "none"} />;
            return null;
          })}
        </svg>
      </div>
      <div className="w-44 border-l border-white/10 p-3 text-xs text-white/60" style={{ background: "#242424" }}>
        <div className="text-white/40 text-[10px] mb-2">Objects ({shapes.length})</div>
        {shapes.map((s, i) => (
          <div key={i} onClick={() => setSelectedIdx(i)}
            className={`flex items-center gap-2 px-2 py-1 rounded cursor-pointer mb-1 ${i === selectedIdx ? "bg-[#3584e4]/20 text-white" : "hover:bg-white/5"}`}>
            <div className="w-3 h-3 rounded-sm" style={{ background: s.fill }} />
            <span className="capitalize">{s.type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
