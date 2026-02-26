import { useState, useEffect } from "react";
import useDesktopStore from "@/store/desktopStore";
import { fs } from "@/engines/filesystem";
import TopPanel from "./TopPanel";
import Dock from "./Dock";
import Window from "./Window";
import Terminal from "@/components/apps/Terminal";
import FileManager from "@/components/apps/FileManager";
import WebBrowser from "@/components/apps/WebBrowser";
import TextEditor from "@/components/apps/TextEditor";
import CalculatorApp from "@/components/apps/Calculator";
import Notes from "@/components/apps/Notes";
import SettingsApp from "@/components/apps/Settings";
import SoftwareCenter from "@/components/apps/SoftwareCenter";
import ImageViewer from "@/components/apps/ImageViewer";
import SystemMonitor from "@/components/apps/SystemMonitor";
import ClockApp from "@/components/apps/ClockApp";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

const APP_COMPONENTS = {
  terminal: Terminal,
  files: FileManager,
  browser: WebBrowser,
  editor: TextEditor,
  calculator: CalculatorApp,
  notes: Notes,
  settings: SettingsApp,
  software: SoftwareCenter,
  imageviewer: ImageViewer,
  monitor: SystemMonitor,
  clock: ClockApp,
};

export default function Desktop() {
  const { windows, currentWorkspace, wallpaper, notifications, openWindow, addNotification } =
    useDesktopStore();
  const [fsReady, setFsReady] = useState(false);

  useEffect(() => {
    fs.init().then(() => {
      setFsReady(true);
      addNotification("Welcome to Debian Desktop");
    });
  }, []);

  const handleNewFolder = async () => {
    const name = prompt("Folder name:");
    if (!name) return;
    await fs.mkdir(`/home/user/Desktop/${name}`);
    addNotification(`Created folder: ${name}`);
  };

  const handleNewFile = async () => {
    const name = prompt("File name:");
    if (!name) return;
    await fs.writeFile(`/home/user/Desktop/${name}`, "");
    addNotification(`Created file: ${name}`);
  };

  if (!fsReady) {
    return (
      <div className="loading-screen" data-testid="fs-loading">
        Initializing filesystem...
      </div>
    );
  }

  const wsWindows = Object.values(windows).filter((w) => w.workspace === currentWorkspace);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="desktop-container" data-testid="desktop-container">
        <ContextMenu>
          <ContextMenuTrigger asChild>
            <div
              className="desktop-background"
              style={{ backgroundImage: `url(${wallpaper})` }}
              data-testid="desktop-background"
            />
          </ContextMenuTrigger>
          <ContextMenuContent className="w-56" data-testid="desktop-context-menu">
            <ContextMenuItem onClick={handleNewFolder} data-testid="ctx-new-folder">
              New Folder
            </ContextMenuItem>
            <ContextMenuItem onClick={handleNewFile} data-testid="ctx-new-file">
              New File
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem
              onClick={() => openWindow("terminal")}
              data-testid="ctx-open-terminal"
            >
              Open Terminal
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() => openWindow("files")}
              data-testid="ctx-open-files"
            >
              Open Files
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem
              onClick={() => openWindow("settings")}
              data-testid="ctx-settings"
            >
              Settings
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>

        <TopPanel />

        {wsWindows.map((win) => {
          const AppComponent = APP_COMPONENTS[win.appId];
          return (
            <Window key={win.id} window={win}>
              {AppComponent && <AppComponent windowId={win.id} />}
            </Window>
          );
        })}

        <Dock />

        <div className="notification-area" data-testid="notification-area">
          {notifications.map((n) => (
            <div key={n.id} className="notification-item" data-testid="notification-item">
              {n.message}
            </div>
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
}
