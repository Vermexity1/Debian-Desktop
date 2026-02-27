import { useState } from "react";
import { ChevronRight, ChevronDown, FileText, Folder, Search, GitBranch, Bug, Blocks, Play, Terminal as TermIcon } from "lucide-react";
import { fs } from "@/engines/filesystem";

const FILE_TREE = [
  { name: "src", type: "dir", open: true, children: [
    { name: "index.js", type: "file", lang: "javascript", content: 'import React from "react";\nimport ReactDOM from "react-dom/client";\nimport App from "./App";\n\nconst root = ReactDOM.createRoot(\n  document.getElementById("root")\n);\nroot.render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n);' },
    { name: "App.js", type: "file", lang: "javascript", content: 'import { useState } from "react";\n\nexport default function App() {\n  const [count, setCount] = useState(0);\n\n  return (\n    <div className="app">\n      <h1>Hello World</h1>\n      <p>Count: {count}</p>\n      <button onClick={() => setCount(c => c + 1)}>\n        Increment\n      </button>\n    </div>\n  );\n}' },
    { name: "styles.css", type: "file", lang: "css", content: '.app {\n  font-family: sans-serif;\n  padding: 20px;\n  max-width: 600px;\n  margin: 0 auto;\n}\n\nh1 {\n  color: #333;\n}\n\nbutton {\n  padding: 8px 16px;\n  background: #0066cc;\n  color: white;\n  border: none;\n  border-radius: 4px;\n  cursor: pointer;\n}' },
  ]},
  { name: "package.json", type: "file", lang: "json", content: '{\n  "name": "my-app",\n  "version": "1.0.0",\n  "dependencies": {\n    "react": "^19.0.0",\n    "react-dom": "^19.0.0"\n  }\n}' },
  { name: "README.md", type: "file", lang: "markdown", content: '# My Project\n\nA sample project.\n\n## Getting Started\n\n```bash\nnpm install\nnpm start\n```' },
];

export default function VSCodeApp() {
  const [tree, setTree] = useState(FILE_TREE);
  const [openFile, setOpenFile] = useState(FILE_TREE[0].children[1]);
  const [content, setContent] = useState(FILE_TREE[0].children[1].content);
  const [openTabs, setOpenTabs] = useState([FILE_TREE[0].children[1]]);
  const [termOutput, setTermOutput] = useState("user@debian:~/project$ ");
  const [termInput, setTermInput] = useState("");
  const [showTerm, setShowTerm] = useState(true);
  const [sidebarTab, setSidebarTab] = useState("files");

  const openFileHandler = (file) => {
    setOpenFile(file);
    setContent(file.content);
    if (!openTabs.find((t) => t.name === file.name)) {
      setOpenTabs([...openTabs, file]);
    }
  };

  const closeTab = (file, e) => {
    e.stopPropagation();
    const updated = openTabs.filter((t) => t.name !== file.name);
    setOpenTabs(updated);
    if (openFile?.name === file.name) {
      if (updated.length > 0) { setOpenFile(updated[updated.length - 1]); setContent(updated[updated.length - 1].content); }
      else { setOpenFile(null); setContent(""); }
    }
  };

  const toggleDir = (item) => {
    setTree((prev) => prev.map((i) => i.name === item.name ? { ...i, open: !i.open } : i));
  };

  const renderTree = (items, depth = 0) => items.map((item) => (
    <div key={item.name}>
      <button className={`w-full flex items-center gap-1 px-2 py-0.5 text-xs hover:bg-white/5 ${openFile?.name === item.name ? "bg-white/10 text-white" : "text-white/70"}`}
        style={{ paddingLeft: 8 + depth * 12 }}
        onClick={() => item.type === "dir" ? toggleDir(item) : openFileHandler(item)}
        data-testid={`vsc-file-${item.name}`}>
        {item.type === "dir" ? (item.open ? <ChevronDown size={12} /> : <ChevronRight size={12} />) : <FileText size={12} className="text-white/40" />}
        <span className="truncate">{item.name}</span>
      </button>
      {item.type === "dir" && item.open && item.children && renderTree(item.children, depth + 1)}
    </div>
  ));

  const sideIcons = [
    { id: "files", icon: Folder },
    { id: "search", icon: Search },
    { id: "git", icon: GitBranch },
    { id: "debug", icon: Bug },
    { id: "extensions", icon: Blocks },
  ];

  return (
    <div className="flex flex-col h-full w-full" style={{ background: "#1e1e1e" }} data-testid="vscode-app">
      <div className="flex items-center px-2 py-0.5 text-[10px] text-white/50" style={{ background: "#323233", borderBottom: "1px solid #252526" }}>
        <span className="mr-4 text-white/80 font-bold">VS Code</span>
        <span className="mr-3">File</span><span className="mr-3">Edit</span><span className="mr-3">View</span><span className="mr-3">Run</span><span className="mr-3">Terminal</span>
      </div>
      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-col items-center py-1 gap-1 border-r border-[#252526]" style={{ width: 40, background: "#252526" }}>
          {sideIcons.map((s) => (
            <button key={s.id} onClick={() => setSidebarTab(s.id)}
              className={`p-2 rounded ${sidebarTab === s.id ? "text-white border-l-2 border-white" : "text-white/40 hover:text-white/70"}`}
              data-testid={`vsc-sidebar-${s.id}`}>
              <s.icon size={18} />
            </button>
          ))}
        </div>
        <div className="border-r border-[#252526] overflow-y-auto" style={{ width: 180, background: "#252526" }}>
          <div className="px-3 py-1 text-[10px] text-white/40 uppercase tracking-wider">Explorer</div>
          {renderTree(tree)}
        </div>
        <div className="flex flex-col flex-1">
          <div className="flex items-center border-b border-[#252526]" style={{ background: "#252526", minHeight: 28 }}>
            {openTabs.map((tab) => (
              <div key={tab.name} onClick={() => openFileHandler(tab)}
                className={`flex items-center gap-1 px-3 py-1 text-xs cursor-pointer border-r border-[#1e1e1e] ${openFile?.name === tab.name ? "bg-[#1e1e1e] text-white" : "text-white/50 hover:text-white/70"}`}
                data-testid={`vsc-tab-${tab.name}`}>
                <span>{tab.name}</span>
                <button className="ml-1 text-[10px] hover:text-white" onClick={(e) => closeTab(tab, e)}>x</button>
              </div>
            ))}
          </div>
          <div className="flex-1 overflow-hidden flex flex-col">
            <textarea value={content} onChange={(e) => setContent(e.target.value)} spellCheck={false}
              className="flex-1 bg-transparent text-white/90 p-4 font-mono text-xs leading-5 outline-none resize-none"
              style={{ tabSize: 2 }} data-testid="vsc-editor" />
            {showTerm && (
              <div className="border-t border-[#252526]" style={{ height: 120, background: "#1a1a1a" }}>
                <div className="flex items-center px-2 py-0.5 text-[10px] border-b border-[#252526]">
                  <button className="text-white/50 flex items-center gap-1" onClick={() => setShowTerm(!showTerm)}><TermIcon size={11} />Terminal</button>
                </div>
                <div className="p-2 font-mono text-[11px] text-white/80 h-full overflow-y-auto">
                  <pre className="whitespace-pre-wrap">{termOutput}</pre>
                  <form onSubmit={(e) => { e.preventDefault(); setTermOutput((o) => o + termInput + "\n$ "); setTermInput(""); }} className="flex">
                    <input value={termInput} onChange={(e) => setTermInput(e.target.value)} className="flex-1 bg-transparent border-none outline-none text-white/80 font-mono text-[11px]" data-testid="vsc-terminal-input" />
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between px-2 py-0.5 text-[9px]" style={{ background: "#007acc", color: "white" }}>
        <div className="flex items-center gap-3"><GitBranch size={10} /> main</div>
        <div className="flex items-center gap-3"><span>{openFile?.lang || "plain"}</span><span>UTF-8</span><span>LF</span></div>
      </div>
    </div>
  );
}
