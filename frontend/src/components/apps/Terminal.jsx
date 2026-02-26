import { useState, useEffect, useRef, useCallback } from "react";
import { fs } from "@/engines/filesystem";
import { executeCommand } from "@/engines/terminal";
import useDesktopStore from "@/store/desktopStore";

export default function Terminal() {
  const { user } = useDesktopStore();
  const username = user?.username || "user";
  const [cwd, setCwd] = useState("/home/user");
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [cmdHistory, setCmdHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const outputRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setHistory([
      { type: "output", text: `Welcome to Debian GNU/Linux 12 (bookworm)\nType 'help' for available commands.\n` },
    ]);
  }, []);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [history]);

  const getPrompt = useCallback(
    (path) => {
      const display = path === "/home/user" ? "~" : path.replace("/home/user", "~");
      return `${username}@debian:${display}$`;
    },
    [username]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cmd = input.trim();
    setInput("");
    setHistIdx(-1);

    const promptLine = { type: "prompt", text: `${getPrompt(cwd)} ${cmd}` };
    setHistory((h) => [...h, promptLine]);

    if (cmd) {
      setCmdHistory((h) => [cmd, ...h]);
      const result = await executeCommand(cmd, fs, cwd, username);
      if (result.output === "__CLEAR__") {
        setHistory([]);
      } else if (result.output === "__EXIT__") {
        setHistory([]);
      } else if (result.output) {
        setHistory((h) => [...h, { type: "output", text: result.output }]);
      }
      if (result.newCwd !== cwd) setCwd(result.newCwd);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const newIdx = Math.min(histIdx + 1, cmdHistory.length - 1);
      setHistIdx(newIdx);
      if (cmdHistory[newIdx]) setInput(cmdHistory[newIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const newIdx = histIdx - 1;
      if (newIdx < 0) {
        setHistIdx(-1);
        setInput("");
      } else {
        setHistIdx(newIdx);
        setInput(cmdHistory[newIdx] || "");
      }
    }
  };

  const focusInput = () => inputRef.current?.focus();

  return (
    <div className="terminal-container" onClick={focusInput} data-testid="terminal-app">
      <div className="terminal-output" ref={outputRef}>
        {history.map((line, i) => (
          <span key={i} className="terminal-line">
            {line.type === "prompt" ? (
              <>
                <span className="terminal-prompt">
                  {line.text.split("$")[0]}$
                </span>
                <span> {line.text.split("$ ").slice(1).join("$ ")}</span>
              </>
            ) : (
              line.text
            )}
          </span>
        ))}
      </div>
      <form className="terminal-input-row" onSubmit={handleSubmit}>
        <span className="terminal-prompt">{getPrompt(cwd)} </span>
        <input
          ref={inputRef}
          className="terminal-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          spellCheck={false}
          data-testid="terminal-input"
        />
      </form>
    </div>
  );
}
