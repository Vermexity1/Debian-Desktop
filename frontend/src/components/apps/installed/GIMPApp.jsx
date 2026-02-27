import { useState, useRef, useEffect, useCallback } from "react";
import { MousePointer, Square, Circle, Minus, Type, Eraser, Pipette } from "lucide-react";

const TOOLS = [
  { id: "brush", icon: MousePointer, label: "Brush" },
  { id: "eraser", icon: Eraser, label: "Eraser" },
  { id: "line", icon: Minus, label: "Line" },
  { id: "rect", icon: Square, label: "Rectangle" },
  { id: "ellipse", icon: Circle, label: "Ellipse" },
  { id: "text", icon: Type, label: "Text" },
  { id: "picker", icon: Pipette, label: "Color Picker" },
];

export default function GIMPApp() {
  const canvasRef = useRef(null);
  const [tool, setTool] = useState("brush");
  const [color, setColor] = useState("#ffffff");
  const [brushSize, setBrushSize] = useState(4);
  const [drawing, setDrawing] = useState(false);
  const [lastPos, setLastPos] = useState(null);
  const [canvasSize, setCanvasSize] = useState({ w: 640, h: 480 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#2d2d2d";
    ctx.fillRect(0, 0, canvasSize.w, canvasSize.h);
  }, [canvasSize]);

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleDown = (e) => {
    const pos = getPos(e);
    setDrawing(true);
    setLastPos(pos);
    if (tool === "picker") {
      const ctx = canvasRef.current.getContext("2d");
      const pixel = ctx.getImageData(pos.x, pos.y, 1, 1).data;
      setColor(`#${[pixel[0], pixel[1], pixel[2]].map(v => v.toString(16).padStart(2, "0")).join("")}`);
      setDrawing(false);
    }
    if (tool === "text") {
      const text = prompt("Enter text:");
      if (text) {
        const ctx = canvasRef.current.getContext("2d");
        ctx.fillStyle = color;
        ctx.font = `${brushSize * 4}px Cantarell, sans-serif`;
        ctx.fillText(text, pos.x, pos.y);
      }
      setDrawing(false);
    }
  };

  const handleMove = useCallback((e) => {
    if (!drawing || !lastPos) return;
    const pos = getPos(e);
    const ctx = canvasRef.current.getContext("2d");
    if (tool === "brush") {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (tool === "eraser") {
      ctx.strokeStyle = "#2d2d2d";
      ctx.lineWidth = brushSize * 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
    setLastPos(pos);
  }, [drawing, lastPos, tool, color, brushSize]);

  const handleUp = useCallback((e) => {
    if (!drawing || !lastPos) { setDrawing(false); return; }
    const pos = getPos(e);
    const ctx = canvasRef.current.getContext("2d");
    if (tool === "rect") {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.strokeRect(lastPos.x, lastPos.y, pos.x - lastPos.x, pos.y - lastPos.y);
    } else if (tool === "ellipse") {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.beginPath();
      const rx = Math.abs(pos.x - lastPos.x) / 2, ry = Math.abs(pos.y - lastPos.y) / 2;
      const cx = (lastPos.x + pos.x) / 2, cy = (lastPos.y + pos.y) / 2;
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (tool === "line") {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
    setDrawing(false);
    setLastPos(null);
  }, [drawing, lastPos, tool, color, brushSize]);

  const clearCanvas = () => {
    const ctx = canvasRef.current.getContext("2d");
    ctx.fillStyle = "#2d2d2d";
    ctx.fillRect(0, 0, canvasSize.w, canvasSize.h);
  };

  return (
    <div className="flex h-full w-full" style={{ background: "#1e1e1e" }} data-testid="gimp-app">
      <div className="flex flex-col gap-1 p-2 border-r border-white/10" style={{ width: 48 }}>
        {TOOLS.map((t) => (
          <button key={t.id} onClick={() => setTool(t.id)} title={t.label}
            className={`p-2 rounded ${tool === t.id ? "bg-[#3584e4] text-white" : "text-white/60 hover:bg-white/10"}`}
            data-testid={`gimp-tool-${t.id}`}>
            <t.icon size={16} />
          </button>
        ))}
        <div className="mt-2 flex flex-col items-center gap-2">
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-7 h-7 rounded border-none cursor-pointer" style={{ background: "transparent" }} data-testid="gimp-color" />
          <input type="range" min={1} max={20} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} className="w-8" style={{ writingMode: "bt-lr", WebkitAppearance: "slider-vertical", height: 60 }} data-testid="gimp-brush-size" />
          <span className="text-[9px] text-white/50">{brushSize}px</span>
        </div>
        <button onClick={clearCanvas} className="mt-auto text-[9px] text-white/50 hover:text-white p-1" data-testid="gimp-clear">Clear</button>
      </div>
      <div className="flex-1 flex items-center justify-center overflow-auto p-4" style={{ background: "#3a3a3a" }}>
        <canvas ref={canvasRef} width={canvasSize.w} height={canvasSize.h}
          className="cursor-crosshair shadow-lg" style={{ background: "#2d2d2d", border: "1px solid rgba(255,255,255,0.1)" }}
          onMouseDown={handleDown} onMouseMove={handleMove} onMouseUp={handleUp} onMouseLeave={handleUp}
          data-testid="gimp-canvas" />
      </div>
      <div className="w-48 border-l border-white/10 p-3 text-xs text-white/70 flex flex-col gap-3">
        <div>
          <div className="text-white/40 mb-1">Canvas</div>
          <div>{canvasSize.w} x {canvasSize.h}</div>
        </div>
        <div>
          <div className="text-white/40 mb-1">Tool</div>
          <div className="capitalize">{tool}</div>
        </div>
        <div>
          <div className="text-white/40 mb-1">Color</div>
          <div className="flex items-center gap-2"><div className="w-4 h-4 rounded" style={{ background: color }} />{color}</div>
        </div>
        <div>
          <div className="text-white/40 mb-1">Layers</div>
          <div className="bg-[#303030] rounded p-2 text-[10px]">Background</div>
        </div>
      </div>
    </div>
  );
}
