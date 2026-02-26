import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import { fs } from "@/engines/filesystem";

const NOTES_DIR = "/home/user/Notes";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const loadNotes = useCallback(async () => {
    const children = await fs.readDir(NOTES_DIR);
    if (!children) return;
    const loaded = [];
    for (const name of children) {
      const path = `${NOTES_DIR}/${name}`;
      const node = fs.stat(path);
      if (node && node.type === "file") {
        const text = await fs.readFile(path);
        loaded.push({ name, path, content: text || "", modified: node.modified });
      }
    }
    loaded.sort((a, b) => (b.modified || 0) - (a.modified || 0));
    setNotes(loaded);
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const selectNote = async (note) => {
    setSelected(note.path);
    setTitle(note.name.replace(/\.txt$/, ""));
    setContent(note.content);
  };

  const saveNote = useCallback(async () => {
    if (!selected) return;
    await fs.writeFile(selected, content);
    loadNotes();
  }, [selected, content, loadNotes]);

  useEffect(() => {
    if (!selected) return;
    const timer = setTimeout(saveNote, 500);
    return () => clearTimeout(timer);
  }, [content, saveNote]);

  const createNote = async () => {
    const name = prompt("Note name:", "New Note");
    if (!name) return;
    const path = `${NOTES_DIR}/${name}.txt`;
    await fs.writeFile(path, "");
    await loadNotes();
    setSelected(path);
    setTitle(name);
    setContent("");
  };

  const deleteNote = async (notePath, e) => {
    e.stopPropagation();
    await fs.rm(notePath);
    if (selected === notePath) {
      setSelected(null);
      setTitle("");
      setContent("");
    }
    loadNotes();
  };

  return (
    <div className="notes-app" data-testid="notes-app">
      <div className="notes-sidebar">
        <div className="notes-sidebar-header">
          <h3>Notes</h3>
          <button
            className="fm-toolbar-btn"
            onClick={createNote}
            data-testid="notes-create"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="notes-list">
          {notes.map((note) => (
            <button
              key={note.path}
              className={`notes-list-item ${selected === note.path ? "active" : ""}`}
              onClick={() => selectNote(note)}
              data-testid={`notes-item-${note.name}`}
            >
              <span className="notes-list-item-title">
                {note.name.replace(/\.txt$/, "")}
              </span>
              <span className="notes-list-item-date">
                {new Date(note.modified).toLocaleDateString()}
              </span>
              <button
                className="fm-toolbar-btn"
                onClick={(e) => deleteNote(note.path, e)}
                style={{ alignSelf: "flex-end", opacity: 0.5, padding: 2 }}
                data-testid={`notes-delete-${note.name}`}
              >
                <Trash2 size={11} />
              </button>
            </button>
          ))}
        </div>
      </div>
      <div className="notes-editor">
        {selected ? (
          <>
            <input
              className="notes-editor-title"
              value={title}
              readOnly
              data-testid="notes-title"
            />
            <textarea
              className="notes-editor-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing..."
              data-testid="notes-content"
            />
          </>
        ) : (
          <div className="notes-empty">Select a note or create a new one</div>
        )}
      </div>
    </div>
  );
}
