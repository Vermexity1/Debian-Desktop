import { useState, useEffect } from "react";
import { Wifi, Volume2, Battery, Power } from "lucide-react";
import useDesktopStore from "@/store/desktopStore";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function TopPanel() {
  const [time, setTime] = useState(new Date());
  const { currentWorkspace, workspaceCount, switchWorkspace, logout, user } =
    useDesktopStore();

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (d) =>
    d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    }) +
    "  " +
    d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="top-panel" data-testid="top-panel">
      <div className="top-panel-left">
        <button className="activities-btn" data-testid="activities-btn">
          Activities
        </button>
        <div className="workspace-dots">
          {Array.from({ length: workspaceCount }, (_, i) => (
            <button
              key={i}
              className={`workspace-dot ${i === currentWorkspace ? "active" : ""}`}
              onClick={() => switchWorkspace(i)}
              data-testid={`workspace-dot-${i}`}
            />
          ))}
        </div>
      </div>

      <div className="top-panel-center">
        <span className="panel-clock" data-testid="panel-clock">
          {formatDate(time)}
        </span>
      </div>

      <div className="top-panel-right">
        <div className="system-tray">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="system-tray-btn" data-testid="system-tray-btn">
                <Wifi size={14} />
                <Volume2 size={14} />
                <Battery size={14} />
                <Power size={14} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48" data-testid="system-tray-menu">
              <DropdownMenuItem disabled>
                <Wifi size={14} className="mr-2" /> Wi-Fi: Connected
              </DropdownMenuItem>
              <DropdownMenuItem disabled>
                <Volume2 size={14} className="mr-2" /> Volume: 75%
              </DropdownMenuItem>
              <DropdownMenuItem disabled>
                <Battery size={14} className="mr-2" /> Battery: 100%
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled>
                {user?.username || "user"}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={logout} data-testid="logout-btn">
                <Power size={14} className="mr-2" /> Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
