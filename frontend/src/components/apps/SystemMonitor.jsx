import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";

const PROCESSES = [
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
];

export default function SystemMonitor() {
  const [cpuData, setCpuData] = useState([]);
  const [memData, setMemData] = useState([]);
  const [cpuVal, setCpuVal] = useState(0);
  const [memVal, setMemVal] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const cpu = 5 + Math.random() * 30;
      const mem = 35 + Math.random() * 20;
      setCpuVal(cpu);
      setMemVal(mem);
      setCpuData((prev) => [...prev.slice(-29), { t: Date.now(), v: cpu }]);
      setMemData((prev) => [...prev.slice(-29), { t: Date.now(), v: mem }]);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="system-monitor" data-testid="system-monitor-app">
      <Tabs defaultValue="resources" className="flex flex-col h-full">
        <TabsList
          className="mx-4 mt-2 mb-0 justify-start"
          style={{ background: "#303030" }}
        >
          <TabsTrigger value="resources" data-testid="monitor-tab-resources">
            Resources
          </TabsTrigger>
          <TabsTrigger value="processes" data-testid="monitor-tab-processes">
            Processes
          </TabsTrigger>
        </TabsList>
        <TabsContent value="resources" className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="monitor-section">
            <h3>CPU Usage</h3>
            <div className="monitor-value" style={{ color: "#3584e4" }}>
              {cpuVal.toFixed(1)}%
            </div>
            <div className="monitor-chart-wrapper">
              <ResponsiveContainer width="100%" height={100}>
                <AreaChart data={cpuData}>
                  <XAxis dataKey="t" hide />
                  <YAxis domain={[0, 100]} hide />
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke="#3584e4"
                    fill="#3584e4"
                    fillOpacity={0.2}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="monitor-section">
            <h3>Memory Usage</h3>
            <div className="monitor-value" style={{ color: "#26a269" }}>
              {memVal.toFixed(1)}% ({((memVal / 100) * 4).toFixed(1)} GB / 4.0 GB)
            </div>
            <div className="monitor-chart-wrapper">
              <ResponsiveContainer width="100%" height={100}>
                <AreaChart data={memData}>
                  <XAxis dataKey="t" hide />
                  <YAxis domain={[0, 100]} hide />
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke="#26a269"
                    fill="#26a269"
                    fillOpacity={0.2}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="processes" className="flex-1 overflow-y-auto px-4 pb-4">
          <table className="process-table" data-testid="process-table">
            <thead>
              <tr>
                <th>PID</th>
                <th>Process Name</th>
                <th>CPU %</th>
                <th>Memory %</th>
              </tr>
            </thead>
            <tbody>
              {PROCESSES.map((p) => (
                <tr key={p.pid}>
                  <td>{p.pid}</td>
                  <td>{p.name}</td>
                  <td>{p.cpu.toFixed(1)}</td>
                  <td>{p.mem.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TabsContent>
      </Tabs>
    </div>
  );
}
