import { useState } from "react";
import {
  Globe,
  FileText,
  Image,
  Play,
  Box,
  Pen,
  Music,
  Code,
  Mail,
  Download,
} from "lucide-react";
import useDesktopStore from "@/store/desktopStore";

const PACKAGES = [
  { name: "Firefox", desc: "Web Browser", Icon: Globe, installed: true },
  { name: "LibreOffice", desc: "Office Suite", Icon: FileText, installed: false },
  { name: "GIMP", desc: "Image Editor", Icon: Image, installed: false },
  { name: "VLC", desc: "Media Player", Icon: Play, installed: false },
  { name: "Blender", desc: "3D Creation Suite", Icon: Box, installed: false },
  { name: "Inkscape", desc: "Vector Graphics", Icon: Pen, installed: false },
  { name: "Audacity", desc: "Audio Editor", Icon: Music, installed: false },
  { name: "VS Code", desc: "Code Editor", Icon: Code, installed: false },
  { name: "Thunderbird", desc: "Email Client", Icon: Mail, installed: false },
  { name: "Transmission", desc: "BitTorrent Client", Icon: Download, installed: false },
];

export default function SoftwareCenter() {
  const [packages, setPackages] = useState(PACKAGES);
  const { addNotification } = useDesktopStore();

  const toggleInstall = (idx) => {
    const updated = [...packages];
    const pkg = updated[idx];
    pkg.installed = !pkg.installed;
    setPackages(updated);
    addNotification(
      pkg.installed
        ? `${pkg.name} installed successfully`
        : `${pkg.name} removed`
    );
  };

  return (
    <div className="software-center" data-testid="software-center-app">
      <div className="sc-header">
        <h2>Software Center</h2>
        <p style={{ fontSize: "0.8125rem", color: "#9a9996", marginTop: 4 }}>
          Browse and install applications
        </p>
      </div>
      <div className="sc-grid">
        {packages.map((pkg, i) => (
          <div key={pkg.name} className="sc-card" data-testid={`sc-card-${pkg.name}`}>
            <div className="sc-card-icon">
              <pkg.Icon size={24} color="#9a9996" />
            </div>
            <div className="sc-card-info">
              <div className="sc-card-name">{pkg.name}</div>
              <div className="sc-card-desc">{pkg.desc}</div>
            </div>
            <button
              className={`sc-card-btn ${pkg.installed ? "remove" : "install"}`}
              onClick={() => toggleInstall(i)}
              data-testid={`sc-btn-${pkg.name}`}
            >
              {pkg.installed ? "Remove" : "Install"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
