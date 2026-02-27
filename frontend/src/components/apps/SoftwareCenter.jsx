import { useState, useEffect, useCallback } from "react";
import {
  Globe, FileText, Image, Play, Box, Pen, Music, Code, Mail, Download,
  Check, Loader2, AlertCircle, Search,
} from "lucide-react";
import useDesktopStore, { INSTALLABLE_APPS } from "@/store/desktopStore";
import { fs } from "@/engines/filesystem";
import { Progress } from "@/components/ui/progress";

const ICON_MAP = { Globe, FileText, Image, Play, Box, Pen, Music, Code, Mail, Download };

const INSTALL_LOG_LINES = [
  "Reading package lists...",
  "Building dependency tree...",
  "Reading state information...",
  "Fetching dependencies...",
  "Downloading packages...",
  "Unpacking archives...",
  "Setting up application...",
  "Processing triggers...",
  "Configuring desktop entry...",
  "Installation complete.",
];

export default function SoftwareCenter() {
  const { installedApps, installApp, uninstallApp, addNotification } = useDesktopStore();
  const [installing, setInstalling] = useState({});
  const [uninstalling, setUninstalling] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [logLines, setLogLines] = useState({});
  const [error, setError] = useState({});

  const packages = Object.values(INSTALLABLE_APPS);

  const handleInstall = useCallback(async (appId) => {
    const meta = INSTALLABLE_APPS[appId];
    if (!meta) return;

    setInstalling((prev) => ({ ...prev, [appId]: 0 }));
    setLogLines((prev) => ({ ...prev, [appId]: [] }));
    setError((prev) => ({ ...prev, [appId]: null }));

    for (let i = 0; i <= 100; i += 2) {
      await new Promise((r) => setTimeout(r, 40));
      setInstalling((prev) => ({ ...prev, [appId]: i }));
      const logIdx = Math.floor((i / 100) * INSTALL_LOG_LINES.length);
      if (logIdx < INSTALL_LOG_LINES.length) {
        setLogLines((prev) => {
          const current = prev[appId] || [];
          if (!current.includes(INSTALL_LOG_LINES[logIdx])) {
            return { ...prev, [appId]: [...current, INSTALL_LOG_LINES[logIdx]] };
          }
          return prev;
        });
      }
    }

    try {
      await installApp(appId);

      if (fs.ready) {
        if (!fs.getNode("/usr/share/applications")) {
          await fs.mkdir("/usr/share/applications");
        }
        await fs.writeFile(
          `/usr/share/applications/${appId}.desktop`,
          `[Desktop Entry]\nName=${meta.name}\nExec=${appId}\nType=Application\nVersion=${meta.version}\nComment=${meta.desc}`
        );
        await fs.writeFile(
          `/home/user/Desktop/${meta.name}.desktop`,
          `[Desktop Entry]\nName=${meta.name}\nExec=${appId}\nType=Application\nIcon=${meta.iconName}`
        );
      }

      addNotification(`${meta.name} installed successfully`);
    } catch (err) {
      setError((prev) => ({ ...prev, [appId]: "Installation failed" }));
      addNotification(`Failed to install ${meta.name}`);
    }

    setInstalling((prev) => {
      const next = { ...prev };
      delete next[appId];
      return next;
    });
  }, [installApp, addNotification]);

  const handleUninstall = useCallback(async (appId) => {
    const meta = INSTALLABLE_APPS[appId];
    if (!meta) return;

    setUninstalling((prev) => ({ ...prev, [appId]: 0 }));

    for (let i = 0; i <= 100; i += 4) {
      await new Promise((r) => setTimeout(r, 30));
      setUninstalling((prev) => ({ ...prev, [appId]: i }));
    }

    await uninstallApp(appId);

    if (fs.ready) {
      if (fs.exists(`/usr/share/applications/${appId}.desktop`)) {
        await fs.rm(`/usr/share/applications/${appId}.desktop`);
      }
      if (fs.exists(`/home/user/Desktop/${meta.name}.desktop`)) {
        await fs.rm(`/home/user/Desktop/${meta.name}.desktop`);
      }
    }

    addNotification(`${meta.name} removed`);
    setUninstalling((prev) => {
      const next = { ...prev };
      delete next[appId];
      return next;
    });
  }, [uninstallApp, addNotification]);

  const filtered = searchQuery.trim()
    ? packages.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.desc.toLowerCase().includes(searchQuery.toLowerCase()))
    : packages;

  return (
    <div className="software-center" data-testid="software-center-app">
      <div className="sc-header">
        <div className="flex items-center justify-between">
          <div>
            <h2>Software Center</h2>
            <p style={{ fontSize: "0.8125rem", color: "#9a9996", marginTop: 4 }}>
              {installedApps.length} of {packages.length} installed
            </p>
          </div>
          <div className="flex items-center gap-2" style={{ background: "rgba(255,255,255,0.06)", borderRadius: 8, padding: "6px 12px" }}>
            <Search size={14} className="text-white/40" />
            <input
              className="bg-transparent border-none text-white text-xs outline-none w-40"
              placeholder="Search applications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="sc-search"
            />
          </div>
        </div>
      </div>
      <div className="sc-grid">
        {filtered.map((pkg) => {
          const isInstalled = installedApps.includes(pkg.id);
          const isInstalling = installing[pkg.id] !== undefined;
          const isUninstalling = uninstalling[pkg.id] !== undefined;
          const progress = installing[pkg.id] ?? uninstalling[pkg.id] ?? 0;
          const hasError = error[pkg.id];
          const IconComp = ICON_MAP[pkg.iconName] || Globe;
          const currentLogs = logLines[pkg.id] || [];

          return (
            <div key={pkg.id} className="sc-card flex-col !items-start !gap-3" data-testid={`sc-card-${pkg.name}`}>
              <div className="flex items-center gap-3 w-full">
                <div className="sc-card-icon" style={{ background: isInstalled ? "rgba(53,132,228,0.15)" : "#404040" }}>
                  <IconComp size={22} color={isInstalled ? "#3584e4" : "#9a9996"} />
                </div>
                <div className="sc-card-info">
                  <div className="sc-card-name">{pkg.name}</div>
                  <div className="sc-card-desc">{pkg.desc}</div>
                  <div style={{ fontSize: "0.6875rem", color: "#5e5c64", marginTop: 2 }}>
                    v{pkg.version} | {pkg.size}
                  </div>
                </div>
                <div className="ml-auto flex-shrink-0">
                  {isInstalling || isUninstalling ? (
                    <div className="flex items-center gap-2">
                      <Loader2 size={14} className="animate-spin text-[#3584e4]" />
                      <span className="text-[10px] text-white/50">
                        {isInstalling ? "Installing" : "Removing"}...
                      </span>
                    </div>
                  ) : hasError ? (
                    <div className="flex items-center gap-1">
                      <AlertCircle size={13} className="text-[#e01b24]" />
                      <button
                        className="sc-card-btn install"
                        onClick={() => handleInstall(pkg.id)}
                        data-testid={`sc-retry-${pkg.name}`}
                      >
                        Retry
                      </button>
                    </div>
                  ) : isInstalled ? (
                    <div className="flex items-center gap-2">
                      <Check size={14} className="text-[#26a269]" />
                      <button
                        className="sc-card-btn remove"
                        onClick={() => handleUninstall(pkg.id)}
                        data-testid={`sc-btn-${pkg.name}`}
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <button
                      className="sc-card-btn install"
                      onClick={() => handleInstall(pkg.id)}
                      data-testid={`sc-btn-${pkg.name}`}
                    >
                      Install
                    </button>
                  )}
                </div>
              </div>
              {(isInstalling || isUninstalling) && (
                <div className="w-full space-y-1">
                  <Progress
                    value={progress}
                    className="h-1.5"
                    data-testid={`sc-progress-${pkg.name}`}
                  />
                  {isInstalling && currentLogs.length > 0 && (
                    <div className="text-[9px] text-white/30 font-mono truncate" data-testid={`sc-log-${pkg.name}`}>
                      {currentLogs[currentLogs.length - 1]}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
