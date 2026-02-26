import { useState, useEffect } from "react";

export default function ClockApp() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = time.getHours() % 12;
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  const hourAngle = (hours + minutes / 60) * 30;
  const minuteAngle = (minutes + seconds / 60) * 6;
  const secondAngle = seconds * 6;

  return (
    <div className="clock-app" data-testid="clock-app">
      <svg viewBox="0 0 200 200" width="180" height="180">
        <circle cx="100" cy="100" r="96" fill="#1e1e1e" stroke="#353535" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x1 = 100 + 78 * Math.sin(angle);
          const y1 = 100 - 78 * Math.cos(angle);
          const x2 = 100 + 88 * Math.sin(angle);
          const y2 = 100 - 88 * Math.cos(angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#9a9996"
              strokeWidth="2"
              strokeLinecap="round"
            />
          );
        })}
        {Array.from({ length: 60 }, (_, i) => {
          if (i % 5 === 0) return null;
          const angle = (i * 6 * Math.PI) / 180;
          const x1 = 100 + 84 * Math.sin(angle);
          const y1 = 100 - 84 * Math.cos(angle);
          const x2 = 100 + 88 * Math.sin(angle);
          const y2 = 100 - 88 * Math.cos(angle);
          return (
            <line
              key={`m${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#5e5c64"
              strokeWidth="1"
              strokeLinecap="round"
            />
          );
        })}
        <line
          x1="100"
          y1="100"
          x2={100 + 48 * Math.sin((hourAngle * Math.PI) / 180)}
          y2={100 - 48 * Math.cos((hourAngle * Math.PI) / 180)}
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="100"
          y1="100"
          x2={100 + 68 * Math.sin((minuteAngle * Math.PI) / 180)}
          y2={100 - 68 * Math.cos((minuteAngle * Math.PI) / 180)}
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1="100"
          y1="100"
          x2={100 + 74 * Math.sin((secondAngle * Math.PI) / 180)}
          y2={100 - 74 * Math.cos((secondAngle * Math.PI) / 180)}
          stroke="#e01b24"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="100" cy="100" r="4" fill="white" />
      </svg>
      <div className="clock-digital" data-testid="clock-digital">
        {time.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })}
      </div>
      <div className="clock-date" data-testid="clock-date">
        {time.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })}
      </div>
    </div>
  );
}
