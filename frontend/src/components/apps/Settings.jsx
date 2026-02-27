import { useState } from "react";
import {
  Palette,
  Monitor,
  Info,
  Wifi,
  User,
  Volume2,
} from "lucide-react";
import useDesktopStore from "@/store/desktopStore";
import useSystemStore from "@/engines/systemStore";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

const WALLPAPERS = [
  "https://images.unsplash.com/photo-1771793079119-741d01efc71a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNTl8MHwxfHNlYXJjaHwyfHxhYnN0cmFjdCUyMGVtZXJhbGQlMjBncmVlbiUyMGRpZ2l0YWwlMjB3YXZlcyUyMGRhcmslMjB3YWxscGFwZXIlMjA0a3xlbnwwfHx8fDE3NzIxNDQ5NDV8MA&ixlib=rb-4.1.0&q=85",
  "https://images.unsplash.com/photo-1475274047050-1d0c55b0e6cd?w=1920&q=80",
  "https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=1920&q=80",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&q=80",
  "https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=1920&q=80",
  "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1920&q=80",
];

const SECTIONS = [
  { id: "appearance", icon: Palette, label: "Appearance" },
  { id: "display", icon: Monitor, label: "Display" },
  { id: "sound", icon: Volume2, label: "Sound" },
  { id: "network", icon: Wifi, label: "Network" },
  { id: "users", icon: User, label: "Users" },
  { id: "about", icon: Info, label: "About" },
];

export default function SettingsApp() {
  const [section, setSection] = useState("appearance");
  const { wallpaper, setWallpaper, user } = useDesktopStore();
  const { volume, brightness, setVolume, setBrightness } = useSystemStore();

  return (
    <div className="settings-app" data-testid="settings-app">
      <div className="settings-sidebar">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            className={`settings-nav-item ${section === s.id ? "active" : ""}`}
            onClick={() => setSection(s.id)}
            data-testid={`settings-nav-${s.id}`}
          >
            <s.icon size={16} />
            {s.label}
          </button>
        ))}
      </div>
      <div className="settings-content">
        {section === "appearance" && (
          <div className="settings-section">
            <h2>Appearance</h2>
            <p style={{ fontSize: "0.8125rem", color: "#9a9996", marginBottom: 16 }}>
              Choose your wallpaper
            </p>
            <div className="wallpaper-grid">
              {WALLPAPERS.map((wp, i) => (
                <div
                  key={i}
                  className={`wallpaper-option ${wallpaper === wp ? "selected" : ""}`}
                  style={{ backgroundImage: `url(${wp})` }}
                  onClick={() => setWallpaper(wp)}
                  data-testid={`wallpaper-option-${i}`}
                />
              ))}
            </div>
          </div>
        )}
        {section === "display" && (
          <div className="settings-section">
            <h2>Display</h2>
            <div className="settings-row">
              <span className="settings-row-label">Resolution</span>
              <span className="settings-row-value">{window.innerWidth} x {window.innerHeight}</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">Brightness</span>
              <div style={{ width: 200 }}>
                <Slider
                  value={[brightness]}
                  min={20}
                  max={100}
                  step={1}
                  onValueChange={(v) => setBrightness(v[0])}
                  data-testid="brightness-slider"
                />
              </div>
              <span className="settings-row-value" style={{ marginLeft: 12 }}>{brightness}%</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">Night Light</span>
              <Switch data-testid="night-light-switch" />
            </div>
          </div>
        )}
        {section === "sound" && (
          <div className="settings-section">
            <h2>Sound</h2>
            <div className="settings-row">
              <span className="settings-row-label">Output Volume</span>
              <div style={{ width: 200 }}>
                <Slider
                  value={[volume]}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={(v) => setVolume(v[0])}
                  data-testid="volume-slider"
                />
              </div>
              <span className="settings-row-value" style={{ marginLeft: 12 }}>{volume}%</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">Input (Microphone)</span>
              <span className="settings-row-value">Built-in Audio</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">Alert Sound</span>
              <span className="settings-row-value">Default</span>
            </div>
          </div>
        )}
        {section === "network" && (
          <div className="settings-section">
            <h2>Network</h2>
            <div className="settings-row">
              <span className="settings-row-label">Wi-Fi</span>
              <span className="settings-row-value">Connected</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">IP Address</span>
              <span className="settings-row-value">192.168.1.100</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">MAC Address</span>
              <span className="settings-row-value">00:1A:2B:3C:4D:5E</span>
            </div>
          </div>
        )}
        {section === "users" && (
          <div className="settings-section">
            <h2>Users</h2>
            <div className="settings-row">
              <span className="settings-row-label">Current User</span>
              <span className="settings-row-value">{user?.username || "user"}</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">User Type</span>
              <span className="settings-row-value">Administrator</span>
            </div>
          </div>
        )}
        {section === "about" && (
          <div className="settings-section">
            <h2>About</h2>
            <div className="settings-row">
              <span className="settings-row-label">Operating System</span>
              <span className="settings-row-value">Debian GNU/Linux 12 (bookworm)</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">Desktop</span>
              <span className="settings-row-value">GNOME 43</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">Kernel</span>
              <span className="settings-row-value">Linux 6.1.0-debian</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">Processor</span>
              <span className="settings-row-value">Virtual CPU @ 2.00GHz</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">Memory</span>
              <span className="settings-row-value">4.0 GB</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">Disk</span>
              <span className="settings-row-value">64 GB</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
