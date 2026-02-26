import { useState } from "react";
import { Delete } from "lucide-react";

export default function CalculatorApp() {
  const [display, setDisplay] = useState("0");
  const [firstOp, setFirstOp] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitSecond, setWaitSecond] = useState(false);

  const inputDigit = (d) => {
    if (waitSecond) {
      setDisplay(String(d));
      setWaitSecond(false);
    } else {
      setDisplay(display === "0" ? String(d) : display + d);
    }
  };

  const inputDot = () => {
    if (waitSecond) {
      setDisplay("0.");
      setWaitSecond(false);
      return;
    }
    if (!display.includes(".")) setDisplay(display + ".");
  };

  const handleOp = (op) => {
    const val = parseFloat(display);
    if (firstOp !== null && operator && !waitSecond) {
      const result = calc(firstOp, val, operator);
      setDisplay(String(result));
      setFirstOp(result);
    } else {
      setFirstOp(val);
    }
    setOperator(op);
    setWaitSecond(true);
  };

  const calc = (a, b, op) => {
    switch (op) {
      case "+": return a + b;
      case "-": return a - b;
      case "*": return a * b;
      case "/": return b !== 0 ? a / b : "Error";
      default: return b;
    }
  };

  const handleEquals = () => {
    if (firstOp !== null && operator) {
      const result = calc(firstOp, parseFloat(display), operator);
      setDisplay(String(result));
      setFirstOp(null);
      setOperator(null);
      setWaitSecond(false);
    }
  };

  const clear = () => {
    setDisplay("0");
    setFirstOp(null);
    setOperator(null);
    setWaitSecond(false);
  };

  const backspace = () => {
    setDisplay(display.length > 1 ? display.slice(0, -1) : "0");
  };

  const toggleSign = () => {
    setDisplay(display.startsWith("-") ? display.slice(1) : "-" + display);
  };

  const percent = () => {
    setDisplay(String(parseFloat(display) / 100));
  };

  const buttons = [
    { label: "C", action: clear, cls: "calc-btn-clear" },
    { label: "+/-", action: toggleSign, cls: "calc-btn-op" },
    { label: "%", action: percent, cls: "calc-btn-op" },
    { label: "/", action: () => handleOp("/"), cls: "calc-btn-op" },
    { label: "7", action: () => inputDigit(7), cls: "calc-btn-num" },
    { label: "8", action: () => inputDigit(8), cls: "calc-btn-num" },
    { label: "9", action: () => inputDigit(9), cls: "calc-btn-num" },
    { label: "*", action: () => handleOp("*"), cls: "calc-btn-op" },
    { label: "4", action: () => inputDigit(4), cls: "calc-btn-num" },
    { label: "5", action: () => inputDigit(5), cls: "calc-btn-num" },
    { label: "6", action: () => inputDigit(6), cls: "calc-btn-num" },
    { label: "-", action: () => handleOp("-"), cls: "calc-btn-op" },
    { label: "1", action: () => inputDigit(1), cls: "calc-btn-num" },
    { label: "2", action: () => inputDigit(2), cls: "calc-btn-num" },
    { label: "3", action: () => inputDigit(3), cls: "calc-btn-num" },
    { label: "+", action: () => handleOp("+"), cls: "calc-btn-op" },
    { label: "0", action: () => inputDigit(0), cls: "calc-btn-num" },
    { label: ".", action: inputDot, cls: "calc-btn-num" },
    { label: "DEL", action: backspace, cls: "calc-btn-op", icon: true },
    { label: "=", action: handleEquals, cls: "calc-btn-eq" },
  ];

  return (
    <div className="calculator" data-testid="calculator-app">
      <div className="calc-display" data-testid="calc-display">
        {display}
      </div>
      <div className="calc-grid">
        {buttons.map((b) => (
          <button
            key={b.label}
            className={`calc-btn ${b.cls}`}
            onClick={b.action}
            data-testid={`calc-btn-${b.label}`}
          >
            {b.icon ? <Delete size={18} /> : b.label}
          </button>
        ))}
      </div>
    </div>
  );
}
