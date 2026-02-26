import { useState, useEffect } from "react";
import { Save, FolderOpen, FilePlus } from "lucide-react";
import { fs } from "@/engines/filesystem";
import useDesktopStore from "@/store/desktopStore";

export default function TextEditor({ windowId }) {
  const { windows, updateWindow, addNotification } = useDesktopStore();
  const win = windows[windowId];
  const [content, setContent] = useState("");
  const [filePath, setFilePath] = useState(win?.props?.filePath || "");
  const [modified, setModified] = useState(false);

  useEffect(() => {
    if (filePath) {
      fs.readFile(filePath).then((text) => {
        if (text !== null) {
          setContent(text);
          setModified(false);
          const name = filePath.split("/").pop();
          updateWindow(windowId, { title: `Text Editor - ${name}` });
        }
      });
    }
  }, [filePath]);

  const handleSave = async () => {
    if (!filePath) {
      const path = prompt("Save as (full path):", "/home/user/Documents/untitled.txt");
      if (!path) return;
      setFilePath(path);
      await fs.writeFile(path, content);
    } else {
      await fs.writeFile(filePath, content);
    }
    setModified(false);
    addNotification("File saved");
  };

  const handleOpen = async () => {
    const path = prompt("Open file (full path):", "/home/user/Documents/");
    if (!path) return;
    const text = await fs.readFile(path);
    if (text !== null) {
      setContent(text);
      setFilePath(path);
      setModified(false);
      const name = path.split("/").pop();
      updateWindow(windowId, { title: `Text Editor - ${name}` });
    } else {
      addNotification("File not found");
    }
  };

  const handleNew = () => {
    setContent("");
    setFilePath("");
    setModified(false);
    updateWindow(windowId, { title: "Text Editor" });
  };

  const lineCount = content.split("\n").length;
  const charCount = content.length;

  return (
    <div className="text-editor" data-testid="text-editor-app">
      <div className="editor-toolbar">
        <button className="editor-toolbar-btn" onClick={handleNew} data-testid="editor-new">
          <FilePlus size={14} style={{ marginRight: 4 }} /> New
        </button>
        <button className="editor-toolbar-btn" onClick={handleOpen} data-testid="editor-open">
          <FolderOpen size={14} style={{ marginRight: 4 }} /> Open
        </button>
        <button className="editor-toolbar-btn" onClick={handleSave} data-testid="editor-save">
          <Save size={14} style={{ marginRight: 4 }} /> Save
        </button>
        {modified && (
          <span style={{ marginLeft: 8, fontSize: "0.7rem", color: "#f8e45c" }}>Modified</span>
        )}
      </div>
      <textarea
        className="editor-textarea"
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          setModified(true);
        }}
        spellCheck={false}
        placeholder="Start typing..."
        data-testid="editor-textarea"
      />
      <div className="editor-status">
        Ln {lineCount}, Col {charCount} {filePath && `| ${filePath}`}
      </div>
    </div>
  );
}
