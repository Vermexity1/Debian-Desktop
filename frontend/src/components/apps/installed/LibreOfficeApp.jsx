import { useState } from "react";
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, Save, FolderOpen, FilePlus, Printer } from "lucide-react";
import { fs } from "@/engines/filesystem";
import useDesktopStore from "@/store/desktopStore";

export default function LibreOfficeApp() {
  const { addNotification } = useDesktopStore();
  const [content, setContent] = useState("<h1>Untitled Document</h1><p>Start typing your document here...</p>");
  const [fileName, setFileName] = useState("Untitled Document");
  const [wordCount, setWordCount] = useState(0);
  const [fontSize, setFontSize] = useState("14");
  const [fontFamily, setFontFamily] = useState("sans-serif");

  const execCmd = (cmd, val) => {
    document.execCommand(cmd, false, val || null);
  };

  const handleInput = (e) => {
    const text = e.target.innerText;
    setWordCount(text.trim() ? text.trim().split(/\s+/).length : 0);
    setContent(e.target.innerHTML);
  };

  const handleSave = async () => {
    const path = `/home/user/Documents/${fileName}.html`;
    await fs.writeFile(path, content);
    addNotification(`Saved: ${fileName}.html`);
  };

  const handleOpen = async () => {
    const path = prompt("Open file:", "/home/user/Documents/");
    if (!path) return;
    const text = await fs.readFile(path);
    if (text !== null) { setContent(text); setFileName(path.split("/").pop().replace(/\.\w+$/, "")); }
    else addNotification("File not found");
  };

  return (
    <div className="flex flex-col h-full w-full" style={{ background: "#f0f0f0" }} data-testid="libreoffice-app">
      <div className="flex items-center gap-1 px-2 py-1 text-xs" style={{ background: "#353535", color: "white", borderBottom: "1px solid #444" }}>
        <button className="editor-toolbar-btn" onClick={handleSave} data-testid="lo-save"><Save size={13} className="mr-1" />Save</button>
        <button className="editor-toolbar-btn" onClick={handleOpen} data-testid="lo-open"><FolderOpen size={13} className="mr-1" />Open</button>
        <button className="editor-toolbar-btn" data-testid="lo-new" onClick={() => { setContent(""); setFileName("Untitled"); }}><FilePlus size={13} className="mr-1" />New</button>
        <button className="editor-toolbar-btn" data-testid="lo-print"><Printer size={13} className="mr-1" />Print</button>
      </div>
      <div className="flex items-center gap-1 px-2 py-1 flex-wrap" style={{ background: "#404040", borderBottom: "1px solid #555" }}>
        <select value={fontFamily} onChange={(e) => { setFontFamily(e.target.value); execCmd("fontName", e.target.value); }}
          className="text-xs bg-[#555] text-white border-none rounded px-1 py-0.5 outline-none" data-testid="lo-font-family">
          <option value="sans-serif">Sans Serif</option><option value="serif">Serif</option><option value="monospace">Monospace</option>
        </select>
        <select value={fontSize} onChange={(e) => { setFontSize(e.target.value); execCmd("fontSize", e.target.value); }}
          className="text-xs bg-[#555] text-white border-none rounded px-1 py-0.5 outline-none w-12" data-testid="lo-font-size">
          {[1, 2, 3, 4, 5, 6, 7].map((s) => <option key={s} value={s}>{s * 4 + 6}</option>)}
        </select>
        <div className="w-px h-5 bg-white/20 mx-1" />
        <button className="p-1 rounded hover:bg-white/10 text-white" onClick={() => execCmd("bold")} data-testid="lo-bold"><Bold size={14} /></button>
        <button className="p-1 rounded hover:bg-white/10 text-white" onClick={() => execCmd("italic")} data-testid="lo-italic"><Italic size={14} /></button>
        <button className="p-1 rounded hover:bg-white/10 text-white" onClick={() => execCmd("underline")} data-testid="lo-underline"><Underline size={14} /></button>
        <div className="w-px h-5 bg-white/20 mx-1" />
        <button className="p-1 rounded hover:bg-white/10 text-white" onClick={() => execCmd("justifyLeft")} data-testid="lo-align-left"><AlignLeft size={14} /></button>
        <button className="p-1 rounded hover:bg-white/10 text-white" onClick={() => execCmd("justifyCenter")} data-testid="lo-align-center"><AlignCenter size={14} /></button>
        <button className="p-1 rounded hover:bg-white/10 text-white" onClick={() => execCmd("justifyRight")} data-testid="lo-align-right"><AlignRight size={14} /></button>
      </div>
      <div className="flex-1 overflow-auto p-8" style={{ background: "#525659" }}>
        <div contentEditable suppressContentEditableWarning className="mx-auto shadow-xl"
          style={{ background: "white", color: "#333", minHeight: 800, maxWidth: 700, padding: 60, fontFamily, fontSize: `${Number(fontSize) * 4 + 6}px`, lineHeight: 1.6, outline: "none" }}
          onInput={handleInput} dangerouslySetInnerHTML={{ __html: content }} data-testid="lo-editor" />
      </div>
      <div className="flex items-center justify-between px-3 py-1 text-[10px]" style={{ background: "#353535", color: "#aaa", borderTop: "1px solid #444" }}>
        <span>{fileName}.html</span>
        <span>Words: {wordCount} | Page 1 of 1</span>
      </div>
    </div>
  );
}
