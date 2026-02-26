import { useState, useEffect, useCallback } from "react";
import {
  Folder,
  FileText,
  ArrowLeft,
  ArrowUp,
  Home,
  Download,
  Image,
  Music,
  File,
  FolderPlus,
  FilePlus,
  Trash2,
} from "lucide-react";
import { fs } from "@/engines/filesystem";
import useDesktopStore from "@/store/desktopStore";

const SIDEBAR = [
  { path: "/home/user", icon: Home, label: "Home" },
  { path: "/home/user/Documents", icon: FileText, label: "Documents" },
  { path: "/home/user/Downloads", icon: Download, label: "Downloads" },
  { path: "/home/user/Pictures", icon: Image, label: "Pictures" },
  { path: "/home/user/Music", icon: Music, label: "Music" },
  { path: "/home/user/Desktop", icon: File, label: "Desktop" },
];

export default function FileManager() {
  const [currentPath, setCurrentPath] = useState("/home/user");
  const [entries, setEntries] = useState([]);
  const { openWindow, addNotification } = useDesktopStore();

  const loadDir = useCallback(async (path) => {
    const children = await fs.readDir(path);
    if (!children) return;
    const items = children.map((name) => {
      const fullPath = path === "/" ? "/" + name : path + "/" + name;
      const node = fs.stat(fullPath);
      return { name, fullPath, ...(node || { type: "file" }) };
    });
    items.sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === "dir" ? -1 : 1;
    });
    setEntries(items);
  }, []);

  useEffect(() => {
    loadDir(currentPath);
  }, [currentPath, loadDir]);

  const navigate = (item) => {
    if (item.type === "dir") {
      setCurrentPath(item.fullPath);
    } else {
      openWindow("editor", { filePath: item.fullPath });
    }
  };

  const goUp = () => {
    const parent = currentPath.substring(0, currentPath.lastIndexOf("/")) || "/";
    setCurrentPath(parent);
  };

  const handleNewFolder = async () => {
    const name = prompt("Folder name:");
    if (!name) return;
    await fs.mkdir(`${currentPath}/${name}`);
    loadDir(currentPath);
    addNotification(`Created folder: ${name}`);
  };

  const handleNewFile = async () => {
    const name = prompt("File name:");
    if (!name) return;
    await fs.writeFile(`${currentPath}/${name}`, "");
    loadDir(currentPath);
    addNotification(`Created file: ${name}`);
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    await fs.rm(item.fullPath);
    loadDir(currentPath);
  };

  return (
    <div className="file-manager" data-testid="file-manager-app">
      <div className="fm-sidebar">
        {SIDEBAR.map((s) => (
          <button
            key={s.path}
            className={`fm-sidebar-item ${currentPath === s.path ? "active" : ""}`}
            onClick={() => setCurrentPath(s.path)}
            data-testid={`fm-sidebar-${s.label.toLowerCase()}`}
          >
            <s.icon size={16} />
            {s.label}
          </button>
        ))}
      </div>
      <div className="fm-main">
        <div className="fm-toolbar">
          <button className="fm-toolbar-btn" onClick={goUp} data-testid="fm-go-up">
            <ArrowUp size={16} />
          </button>
          <button className="fm-toolbar-btn" onClick={() => setCurrentPath("/home/user")} data-testid="fm-go-home">
            <ArrowLeft size={16} />
          </button>
          <span className="fm-path" data-testid="fm-current-path">{currentPath}</span>
          <button className="fm-toolbar-btn" onClick={handleNewFolder} data-testid="fm-new-folder" title="New Folder">
            <FolderPlus size={16} />
          </button>
          <button className="fm-toolbar-btn" onClick={handleNewFile} data-testid="fm-new-file" title="New File">
            <FilePlus size={16} />
          </button>
        </div>
        <div className="fm-grid">
          {entries.length === 0 && (
            <div style={{ gridColumn: "1/-1", color: "#9a9996", padding: 20, textAlign: "center" }}>
              Empty folder
            </div>
          )}
          {entries.map((item) => (
            <div
              key={item.name}
              className="fm-item"
              onDoubleClick={() => navigate(item)}
              data-testid={`fm-item-${item.name}`}
            >
              {item.type === "dir" ? (
                <Folder size={40} color="#3584e4" />
              ) : (
                <FileText size={40} color="#9a9996" />
              )}
              <span className="fm-item-name">{item.name}</span>
              <button
                className="fm-toolbar-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(item);
                }}
                style={{ opacity: 0.5, padding: 2 }}
                data-testid={`fm-delete-${item.name}`}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
