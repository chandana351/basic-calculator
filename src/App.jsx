import { useEffect, useMemo, useState } from "react";

const buttons = [
  "C",
  "⌫",
  "%",
  "÷",
  "7",
  "8",
  "9",
  "×",
  "4",
  "5",
  "6",
  "−",
  "1",
  "2",
  "3",
  "+",
  "0",
  ".",
  "="
];

const operators = ["+", "−", "×", "÷", "%"];

function calculate(expression) {
  if (!expression) return "0";

  const safeExpression = expression
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("−", "-");

  if (!/^[0-9+\-*/%.() ]+$/.test(safeExpression)) {
    return "Error";
  }

  try {
    const result = Function(`"use strict"; return (${safeExpression})`)();
    if (!Number.isFinite(result)) return "Error";
    return Number(result.toFixed(10)).toString();
  } catch {
    return "Error";
  }
}

export default function App() {
  const [display, setDisplay] = useState("0");
  const [history, setHistory] = useState("");
  const [justCalculated, setJustCalculated] = useState(false);

  const expressionPreview = useMemo(() => {
    if (!display || display === "Error") return "Ready";
    return operators.includes(display.at(-1)) ? "Enter next number" : calculate(display);
  }, [display]);

  function handleInput(value) {
    if (value === "C") {
      setDisplay("0");
      setHistory("");
      setJustCalculated(false);
      return;
    }

    if (value === "⌫") {
      setDisplay((current) => (current.length > 1 ? current.slice(0, -1) : "0"));
      setJustCalculated(false);
      return;
    }

    if (value === "=") {
      const result = calculate(display);
      setHistory(`${display} =`);
      setDisplay(result);
      setJustCalculated(true);
      return;
    }

    setDisplay((current) => {
      if (current === "Error") return value;
      if (justCalculated && !operators.includes(value)) {
        setJustCalculated(false);
        return value === "." ? "0." : value;
      }

      setJustCalculated(false);

      if (value === "." && current.split(/[+−×÷%]/).at(-1).includes(".")) {
        return current;
      }

      if (operators.includes(value) && operators.includes(current.at(-1))) {
        return current.slice(0, -1) + value;
      }

      if (current === "0" && !operators.includes(value) && value !== ".") {
        return value;
      }

      return current + value;
    });
  }

  useEffect(() => {
    function onKeyDown(event) {
      const keyMap = {
        Enter: "=",
        Backspace: "⌫",
        Escape: "C",
        "*": "×",
        "/": "÷",
        "-": "−"
      };

      const key = keyMap[event.key] || event.key;
      if ([...buttons, "+", "%"].includes(key)) {
        event.preventDefault();
        handleInput(key);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <main className="app-shell">
      <section className="hero-copy">
        <p className="eyebrow">React Project</p>
        <h1>Basic Calculator</h1>
        <p>
          A polished calculator for quick arithmetic, keyboard input and a clean responsive
          experience.
        </p>
      </section>

      <section className="calculator" aria-label="Calculator">
        <div className="display-panel">
          <p className="history">{history || "Chandana's Calculator"}</p>
          <output className="display">{display}</output>
          <p className="preview">Preview: {expressionPreview}</p>
        </div>

        <div className="keypad">
          {buttons.map((button) => (
            <button
              key={button}
              type="button"
              className={[
                "key",
                operators.includes(button) ? "operator" : "",
                button === "=" ? "equals" : "",
                button === "0" ? "wide" : ""
              ].join(" ")}
              onClick={() => handleInput(button)}
            >
              {button}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
