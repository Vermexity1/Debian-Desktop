function tokenize(input) {
  const tokens = [];
  let cur = "";
  let inQ = false;
  let qChar = "";
  for (const ch of input) {
    if (!inQ && (ch === '"' || ch === "'")) {
      inQ = true;
      qChar = ch;
    } else if (inQ && ch === qChar) {
      inQ = false;
    } else if (!inQ && ch === " ") {
      if (cur) tokens.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur) tokens.push(cur);
  return tokens;
}

async function cmdLs(args, fs, cwd) {
  const showAll = args.includes("-a") || args.includes("-la") || args.includes("-al");
  const showLong = args.includes("-l") || args.includes("-la") || args.includes("-al");
  const target = args.find((a) => !a.startsWith("-")) || cwd;
  const path = fs.resolvePath(target, cwd);
  const node = fs.getNode(path);
  if (!node) return `ls: cannot access '${target}': No such file or directory`;
  if (node.type === "file") return node.name;
  const children = [...(node.children || [])];
  if (showAll) children.unshift(".", "..");
  if (showLong) {
    const lines = children.map((c) => {
      if (c === "." || c === "..") return `drwxr-xr-x  user user  4096  ${c}`;
      const child = fs.getNode(path === "/" ? "/" + c : path + "/" + c);
      if (!child) return c;
      const perm = child.permissions || (child.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--");
      const size = child.size || 4096;
      return `${perm}  user user  ${String(size).padStart(5)}  ${c}`;
    });
    return lines.join("\n");
  }
  return children.join("  ");
}

function cmdCd(args, fs, cwd) {
  const target = args[0] || "~";
  const path = fs.resolvePath(target, cwd);
  const node = fs.getNode(path);
  if (!node) return { output: `bash: cd: ${target}: No such file or directory`, newCwd: cwd };
  if (node.type !== "dir") return { output: `bash: cd: ${target}: Not a directory`, newCwd: cwd };
  return { output: "", newCwd: path };
}

async function cmdCat(args, fs, cwd) {
  if (args.length === 0) return "";
  const results = [];
  for (const a of args) {
    const path = fs.resolvePath(a, cwd);
    const content = await fs.readFile(path);
    if (content === null) {
      results.push(`cat: ${a}: No such file or directory`);
    } else {
      results.push(content);
    }
  }
  return results.join("\n");
}

async function cmdMkdir(args, fs, cwd) {
  if (args.length === 0) return "mkdir: missing operand";
  const results = [];
  for (const a of args.filter((x) => !x.startsWith("-"))) {
    const path = fs.resolvePath(a, cwd);
    const ok = await fs.mkdir(path);
    if (!ok) results.push(`mkdir: cannot create directory '${a}': File exists or invalid path`);
  }
  return results.join("\n");
}

async function cmdTouch(args, fs, cwd) {
  if (args.length === 0) return "touch: missing file operand";
  for (const a of args) {
    const path = fs.resolvePath(a, cwd);
    if (!fs.exists(path)) {
      await fs.writeFile(path, "");
    }
  }
  return "";
}

async function cmdRm(args, fs, cwd) {
  const recursive = args.includes("-r") || args.includes("-rf") || args.includes("-fr");
  const files = args.filter((a) => !a.startsWith("-"));
  if (files.length === 0) return "rm: missing operand";
  const results = [];
  for (const a of files) {
    const path = fs.resolvePath(a, cwd);
    const node = fs.getNode(path);
    if (!node) {
      results.push(`rm: cannot remove '${a}': No such file or directory`);
    } else if (node.type === "dir" && !recursive) {
      results.push(`rm: cannot remove '${a}': Is a directory`);
    } else {
      await fs.rm(path);
    }
  }
  return results.join("\n");
}

async function cmdCp(args, fs, cwd) {
  const files = args.filter((a) => !a.startsWith("-"));
  if (files.length < 2) return "cp: missing destination";
  const src = fs.resolvePath(files[0], cwd);
  const dst = fs.resolvePath(files[1], cwd);
  const ok = await fs.cp(src, dst);
  return ok ? "" : `cp: cannot copy '${files[0]}'`;
}

async function cmdMv(args, fs, cwd) {
  const files = args.filter((a) => !a.startsWith("-"));
  if (files.length < 2) return "mv: missing destination";
  const src = fs.resolvePath(files[0], cwd);
  const dst = fs.resolvePath(files[1], cwd);
  const ok = await fs.mv(src, dst);
  return ok ? "" : `mv: cannot move '${files[0]}'`;
}

function cmdGrep(args, pipeInput) {
  if (args.length === 0) return "Usage: grep PATTERN [FILE]";
  const pattern = args[0];
  const input = pipeInput || "";
  try {
    const regex = new RegExp(pattern, "i");
    return input
      .split("\n")
      .filter((line) => regex.test(line))
      .join("\n");
  } catch {
    return input
      .split("\n")
      .filter((line) => line.includes(pattern))
      .join("\n");
  }
}

async function cmdFind(args, fs, cwd) {
  const startPath = args[0] && !args[0].startsWith("-") ? fs.resolvePath(args[0], cwd) : cwd;
  const nameIdx = args.indexOf("-name");
  const pattern = nameIdx >= 0 && args[nameIdx + 1] ? args[nameIdx + 1].replace(/\*/g, ".*") : null;
  const results = [];
  const walk = (path) => {
    const node = fs.getNode(path);
    if (!node) return;
    if (!pattern || new RegExp(pattern, "i").test(node.name)) {
      results.push(path);
    }
    if (node.type === "dir" && node.children) {
      for (const child of node.children) {
        walk(path === "/" ? "/" + child : path + "/" + child);
      }
    }
  };
  walk(startPath);
  return results.join("\n");
}

function cmdUname(args) {
  if (args.includes("-a")) return "Linux debian 6.1.0-debian #1 SMP x86_64 GNU/Linux";
  if (args.includes("-r")) return "6.1.0-debian";
  return "Linux";
}

function cmdAptGet(args) {
  if (args.length === 0) return "Usage: apt-get [install|remove|update|upgrade] [package]";
  const subcmd = args[0];
  const pkg = args[1] || "";
  if (subcmd === "update") {
    return `Hit:1 http://deb.debian.org/debian bookworm InRelease\nGet:2 http://security.debian.org bookworm-security InRelease [48.0 kB]\nReading package lists... Done`;
  }
  if (subcmd === "upgrade") {
    return "Reading package lists... Done\nCalculating upgrade... Done\n0 upgraded, 0 newly installed, 0 to remove.";
  }
  if (subcmd === "install" && pkg) {
    return `Reading package lists... Done\nBuilding dependency tree... Done\nThe following NEW packages will be installed:\n  ${pkg}\n0 upgraded, 1 newly installed, 0 to remove.\nSetting up ${pkg}... Done`;
  }
  if (subcmd === "remove" && pkg) {
    return `Reading package lists... Done\nThe following packages will be REMOVED:\n  ${pkg}\nRemoving ${pkg}... Done`;
  }
  return `E: Invalid operation ${subcmd}`;
}

function cmdChmod(args) {
  if (args.length < 2) return "chmod: missing operand";
  return "";
}

function cmdHelp() {
  return `Available commands:
  ls [-l] [-a] [path]       List directory contents
  cd [path]                 Change directory
  pwd                       Print working directory
  cat [file]                Display file contents
  echo [text]               Display text
  mkdir [dir]               Create directory
  touch [file]              Create empty file
  rm [-r] [path]            Remove file or directory
  cp [src] [dst]            Copy file
  mv [src] [dst]            Move/rename
  grep [pattern]            Search text (supports pipes)
  find [path] -name [p]     Find files
  chmod [mode] [file]       Change permissions
  apt-get [cmd] [pkg]       Package management
  uname [-a]                System information
  whoami                    Current user
  hostname                  System hostname
  date                      Current date/time
  ps [aux]                  Process status
  df [-h]                   Disk usage
  free [-h]                 Memory usage
  top                       Running processes snapshot
  ifconfig                  Network interfaces
  ip addr                   IP address info
  ping [-c N] [host]        Ping a host
  env                       Environment variables
  kill [pid]                Kill a process
  curl [url]                HTTP request (simulated)
  python3 / python          Python (simulated)
  node                      Node.js (simulated)
  ssh [host]                SSH (simulated)
  alias                     Show aliases
  head / tail / wc          Text processing
  clear                     Clear terminal
  help                      Show this help`;
}

async function runSingle(cmd, args, fs, cwd, pipeInput, username) {
  switch (cmd) {
    case "ls": return { output: await cmdLs(args, fs, cwd) };
    case "cd": return cmdCd(args, fs, cwd);
    case "pwd": return { output: cwd };
    case "cat": return { output: await cmdCat(args, fs, cwd) };
    case "echo": return { output: args.join(" ") };
    case "mkdir": return { output: await cmdMkdir(args, fs, cwd) };
    case "touch": return { output: await cmdTouch(args, fs, cwd) };
    case "rm": return { output: await cmdRm(args, fs, cwd) };
    case "cp": return { output: await cmdCp(args, fs, cwd) };
    case "mv": return { output: await cmdMv(args, fs, cwd) };
    case "grep": return { output: cmdGrep(args, pipeInput) };
    case "find": return { output: await cmdFind(args, fs, cwd) };
    case "chmod": return { output: cmdChmod(args) };
    case "uname": return { output: cmdUname(args) };
    case "whoami": return { output: username || "user" };
    case "hostname": return { output: "debian" };
    case "date": return { output: new Date().toString() };
    case "clear": return { output: "__CLEAR__" };
    case "help": return { output: cmdHelp() };
    case "apt-get":
    case "apt": return { output: cmdAptGet(args) };
    case "sudo": {
      if (args.length === 0) return { output: "usage: sudo command" };
      return runSingle(args[0], args.slice(1), fs, cwd, pipeInput, "root");
    }
    case "history": return { output: "History not available in this session." };
    case "exit": return { output: "__EXIT__" };
    case "man": return { output: args[0] ? `No manual entry for ${args[0]}` : "What manual page do you want?" };
    case "which": return { output: args[0] ? `/usr/bin/${args[0]}` : "which: missing argument" };
    case "head": {
      const n = 10;
      const text = pipeInput || (args[0] ? await fs.readFile(fs.resolvePath(args[0], cwd)) : "");
      return { output: (text || "").split("\n").slice(0, n).join("\n") };
    }
    case "tail": {
      const n = 10;
      const text = pipeInput || (args[0] ? await fs.readFile(fs.resolvePath(args[0], cwd)) : "");
      return { output: (text || "").split("\n").slice(-n).join("\n") };
    }
    case "wc": {
      const text = pipeInput || (args[0] ? await fs.readFile(fs.resolvePath(args[0], cwd)) : "");
      if (!text) return { output: "0 0 0" };
      const lines = text.split("\n").length;
      const words = text.split(/\s+/).filter(Boolean).length;
      return { output: `${lines} ${words} ${text.length}` };
    }
    default:
      return { output: `bash: ${cmd}: command not found` };
  }
}

export async function executeCommand(input, filesystem, cwd, username = "user") {
  if (!input.trim()) return { output: "", newCwd: cwd };

  const segments = input.split("|").map((s) => s.trim()).filter(Boolean);
  let pipeOutput = "";
  let currentCwd = cwd;

  for (const seg of segments) {
    const tokens = tokenize(seg);
    if (tokens.length === 0) continue;
    const result = await runSingle(tokens[0], tokens.slice(1), filesystem, currentCwd, pipeOutput, username);
    pipeOutput = result.output || "";
    if (result.newCwd) currentCwd = result.newCwd;
    if (pipeOutput === "__CLEAR__" || pipeOutput === "__EXIT__") break;
  }

  return { output: pipeOutput, newCwd: currentCwd };
}
