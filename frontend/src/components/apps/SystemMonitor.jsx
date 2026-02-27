import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer } from "recharts";
import useSystemStore from "@/engines/systemStore";

export default function SystemMonitor() {
  const { cpuUsage, cpuHistory, memHistory, battery, network, platform, memory } = useSystemStore();
  const [processes] = useState([
    { pid: 1, name: "systemd", cpu: 0.1, mem: 1.2 },
    { pid: 42, name: "gnome-shell", cpu: 3.2, mem: 8.5 },
    { pid: 87, name: "Xorg", cpu: 1.4, mem: 4.2 },
    { pid: 124, name: "pulseaudio", cpu: 0.3, mem: 1.8 },
    { pid: 156, name: "NetworkManager", cpu: 0.2, mem: 2.1 },
    { pid: 203, name: "firefox-esr", cpu: 12.5, mem: 18.3 },
    { pid: 287, name: "nautilus", cpu: 0.8, mem: 3.4 },
    { pid: 301, name: "gnome-terminal", cpu: 0.5, mem: 2.8 },
    { pid: 345, name: "dbus-daemon", cpu: 0.1, mem: 0.9 },
    { pid: 412, name: "evolution-data", cpu: 0.3, mem: 2.5 },
  ]);

  const memTotalGB = platform.deviceMemory || 4;
  const memUsedPct = memory.jsHeapUsed
    ? (memory.jsHeapUsed / memory.jsHeapLimit) * 100
    : memHistory.length > 0
    ? memHistory[memHistory.length - 1]?.v || 35
    : 35;
  const memUsedGB = (memUsedPct / 100) * memTotalGB;

  return (
    <div className="system-monitor" data-testid="system-monitor-app">
      <Tabs defaultValue="resources" className="flex flex-col h-full">
        <TabsList className="mx-4 mt-2 mb-0 justify-start" style={{ background: "#303030" }}>
          <TabsTrigger value="resources" data-testid="monitor-tab-resources">Resources</TabsTrigger>
          <TabsTrigger value="processes" data-testid="monitor-tab-processes">Processes</TabsTrigger>
          <TabsTrigger value="system" data-testid="monitor-tab-system">System</TabsTrigger>
        </TabsList>

        <TabsContent value="resources" className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="monitor-section">
            <h3>CPU Usage ({platform.cores} cores)</h3>
            <div className="monitor-value" style={{ color: "#3584e4" }}>{cpuUsage.toFixed(1)}%</div>
            <div className="monitor-chart-wrapper">
              <ResponsiveContainer width="100%" height={100}>
                <AreaChart data={cpuHistory}>
                  <XAxis dataKey="t" hide />
                  <YAxis domain={[0, 100]} hide />
                  <Area type="monotone" dataKey="v" stroke="#3584e4" fill="#3584e4" fillOpacity={0.2} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="monitor-section">
            <h3>Memory Usage</h3>
            <div className="monitor-value" style={{ color: "#26a269" }}>
              {memUsedPct.toFixed(1)}% ({memUsedGB.toFixed(1)} GB / {memTotalGB.toFixed(1)} GB)
            </div>
            <div className="monitor-chart-wrapper">
              <ResponsiveContainer width="100%" height={100}>
                <AreaChart data={memHistory}>
                  <XAxis dataKey="t" hide />
                  <YAxis domain={[0, 100]} hide />
                  <Area type="monotone" dataKey="v" stroke="#26a269" fill="#26a269" fillOpacity={0.2} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          {battery.level >= 0 && (
            <div className="monitor-section">
              <h3>Battery</h3>
              <div className="monitor-value" style={{ color: battery.level > 20 ? "#26a269" : "#e01b24" }}>
                {battery.level}%{battery.charging ? " (Charging)" : ""}
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full mt-2">
                <div className={`h-full rounded-full transition-all ${battery.level > 20 ? "bg-green-500" : "bg-red-500"}`} style={{ width: `${battery.level}%` }} />
              </div>
            </div>
          )}
          <div className="monitor-section">
            <h3>Network</h3>
            <div className="monitor-value" style={{ color: network.online ? "#26a269" : "#e01b24" }}>
              {network.online ? "Connected" : "Disconnected"}
            </div>
            <div className="text-xs text-white/50 mt-1">
              {network.type !== "unknown" && <span>Type: {network.type.toUpperCase()}</span>}
              {network.downlink > 0 && <span className="ml-3">Downlink: {network.downlink} Mbps</span>}
              {network.rtt > 0 && <span className="ml-3">RTT: {network.rtt}ms</span>}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="processes" className="flex-1 overflow-y-auto px-4 pb-4">
          <table className="process-table" data-testid="process-table">
            <thead><tr><th>PID</th><th>Process Name</th><th>CPU %</th><th>Memory %</th></tr></thead>
            <tbody>
              {processes.map((p) => (
                <tr key={p.pid}><td>{p.pid}</td><td>{p.name}</td><td>{p.cpu.toFixed(1)}</td><td>{p.mem.toFixed(1)}</td></tr>
              ))}
            </tbody>
          </table>
        </TabsContent>

        <TabsContent value="system" className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="space-y-3 mt-2">
            <div className="monitor-section">
              <h3>Hardware</h3>
              <div className="space-y-2 text-xs text-white/70 mt-2">
                <div className="flex justify-between"><span className="text-white/40">CPU Cores</span><span>{platform.cores}</span></div>
                <div className="flex justify-between"><span className="text-white/40">Device Memory</span><span>{platform.deviceMemory} GB</span></div>
                <div className="flex justify-between"><span className="text-white/40">Touch Points</span><span>{platform.maxTouchPoints}</span></div>
                {memory.jsHeapLimit > 0 && (
                  <div className="flex justify-between"><span className="text-white/40">JS Heap Limit</span><span>{(memory.jsHeapLimit / 1024 / 1024).toFixed(0)} MB</span></div>
                )}
              </div>
            </div>
            <div className="monitor-section">
              <h3>Software</h3>
              <div className="space-y-2 text-xs text-white/70 mt-2">
                <div className="flex justify-between"><span className="text-white/40">OS (simulated)</span><span>Debian GNU/Linux 12</span></div>
                <div className="flex justify-between"><span className="text-white/40">Desktop</span><span>GNOME 43</span></div>
                <div className="flex justify-between"><span className="text-white/40">Kernel</span><span>Linux 6.1.0</span></div>
                <div className="flex justify-between"><span className="text-white/40">Host Platform</span><span>{platform.platform}</span></div>
                <div className="flex justify-between"><span className="text-white/40">Host Browser</span><span>{platform.browser}</span></div>
                <div className="flex justify-between"><span className="text-white/40">Language</span><span>{platform.language}</span></div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
