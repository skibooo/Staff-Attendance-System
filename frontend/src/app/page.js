"use client";

import { useState, useEffect } from "react";

const API_URL = "https://staff-attendance-system-l9i8.onrender.com";

const GRADIENTS = [
  ["#e2723a", "#f0b95c"],
  ["#3c7a5e", "#7fb069"],
  ["#8a6dab", "#c58fd6"],
  ["#4f7cac", "#6fb3e0"],
  ["#b5563c", "#e2916f"],
  ["#b98c3d", "#e0c073"],
];

function gradientFor(name) {
  const sum = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return GRADIENTS[sum % GRADIENTS.length];
}

function initials(name) {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

function greeting(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Kiosk() {
  const [staff, setStaff] = useState([]);
  const [loadingStaff, setLoadingStaff] = useState(true);
  const [now, setNow] = useState(new Date());
  const [selected, setSelected] = useState(null);
  const [pin, setPin] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStaff();
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  async function fetchStaff(retries = 5) {
    setLoadingStaff(true);
    try {
      const res = await fetch(`${API_URL}/staff`);
      const data = await res.json();
      const sorted = [...data].sort((a,b) => a.name.localeCompare(b.name));
      setStaff(sorted);
      setLoadingStaff(false);
    } catch (err) {
      if (retries > 0) {
        setTimeout(() => fetchStaff(retries - 1), 3000);
      } else {
       setLoadingStaff(false);
      }
    }
  }

  function openPinPad(person) {
    setSelected(person);
    setPin("");
    setFeedback(null);
  }

  function closePinPad() {
    setSelected(null);
    setPin("");
    setFeedback(null);
  }

  function press(digit) {
    if (pin.length < 4 && !loading && !feedback) setPin(pin + digit);
  }

  function backspace() {
    if (!loading && !feedback) setPin(pin.slice(0, -1));
  }

  async function submitPin(finalPin) {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/clock-in?staff_id=${selected.id}&pin=${finalPin}`, { method: "POST" });
      const data = await res.json();

      if (data.error === "Already clocked in") {
        const outRes = await fetch(`${API_URL}/clock-out?staff_id=${selected.id}&pin=${finalPin}`, { method: "POST" });
        const outData = await outRes.json();
        setFeedback(
          outData.error
            ? { ok: false, text: outData.error }
            : { ok: true, text: `Clocked out at ${new Date().toLocaleTimeString()}` }
        );
      } else if (data.error) {
        setFeedback({ ok: false, text: data.error });
      } else {
        setFeedback({ ok: true, text: `Clocked in at ${new Date().toLocaleTimeString()}` });
      }
    } catch {
      setFeedback({ ok: false, text: "Connection error. Try again." });
    } finally {
      setLoading(false);
      setTimeout(closePinPad, 1800);
    }
  }

  useEffect(() => {
    if (pin.length === 4) submitPin(pin);
    // eslint-disable-next-line
  }, [pin]);

  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const dateStr = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });

  return (
    <main className="min-h-screen flex flex-col items-center px-6 pt-24 pb-14">
      <div className="w-full max-w-md flex flex-col items-center">
        {/* Hero clock */}
        <div className="relative mb-2">
          <div className="absolute -inset-6 bg-[var(--accent)] opacity-10 blur-3xl rounded-full" />
          <div className="relative flex items-center gap-2 justify-center">
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse-dot" />
            <span className="font-mono text-5xl font-semibold gradient-text tracking-tight whitespace-nowrap">
              {timeStr}
            </span>
          </div>
        </div>
        <div className="font-display text-xs uppercase tracking-[0.25em] text-[var(--text-muted)] bg-[var(--surface)] px-4 py-1.5 rounded-full mb-8 border border-[var(--ring)]">
          {dateStr}
        </div>

        <h1 className="font-display text-2xl font-semibold mb-1">{greeting(now.getHours())}</h1>
        <p className="text-[var(--text-muted)] text-sm mb-8">Tap your name to clock in or out</p>

        {/* Vertical staff list */}
        {loadingStaff ? (
          <div className="text-center py-16 border border-dashed border-[var(--ring)] rounded-2xl w-full">
            <p className="text-[var(--text-muted)] text-sm animate-pulse">
              Connecting...
            </p>
          </div>
        ) : staff.length === 0 ? (
          <div className="text-center py-16 border-dashed border-[var(--ring)] rounded-2x1 w-full">
            <p className="text-[var(--text-muted)] text-sm">
              No staff found. Try reloading the page.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 w-full">
            {staff.map((person) => {
              const [c1, c2] = gradientFor(person.name);
              return (
                <button
                  key={person.id}
                  onClick={() => openPinPad(person)}
                  className="flex items-center gap-4 bg-[var(--surface)] hover:bg-[var(--surface-hover)] border border-[var(--ring)] rounded-2xl px-4 py-3 transition-all hover:translate-x-1 active:scale-[0.98] group"
                >
                  <div
                    className="w-12 h-12 shrink-0 rounded-full flex items-center justify-center font-display font-semibold text-white shadow-lg"
                    style={{ backgroundImage: `linear-gradient(135deg, ${c1}, ${c2})` }}
                  >
                    {initials(person.name)}
                  </div>
                  <span className="font-display text-base font-medium flex-1 text-left">
                    {person.name}
                  </span>
                  <span className="text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-1 transition-all">
                    →
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* PIN modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center px-6 animate-fade-in">
          <div className="bg-[var(--surface)] rounded-3xl p-8 w-full max-w-xs animate-slide-up border border-[var(--ring)]">
            {!feedback && (
              <button onClick={closePinPad} className="text-[var(--text-muted)] text-xs mb-4 hover:text-[var(--text)]">
                ← Back
              </button>
            )}

            <div className="flex flex-col items-center mb-6">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center font-display font-semibold text-white mb-3 shadow-lg"
                style={{ backgroundImage: `linear-gradient(135deg, ${gradientFor(selected.name)[0]}, ${gradientFor(selected.name)[1]})` }}
              >
                {initials(selected.name)}
              </div>
              <h3 className="font-display text-lg font-semibold">{selected.name}</h3>
            </div>

            {feedback ? (
              <div className="flex flex-col items-center py-4 animate-pop">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center mb-4 text-2xl"
                  style={{
                    backgroundColor: feedback.ok ? "rgba(127,176,105,0.15)" : "rgba(224,120,86,0.15)",
                    color: feedback.ok ? "var(--success)" : "var(--danger)",
                  }}
                >
                  {feedback.ok ? "✓" : "✕"}
                </div>
                <p className="text-center text-sm">{feedback.text}</p>
              </div>
            ) : (
              <>
                <div className="flex justify-center gap-3 mb-8">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="w-3.5 h-3.5 rounded-full transition-all"
                      style={{
                        backgroundImage: pin.length > i ? `linear-gradient(135deg, var(--accent), var(--accent-2))` : "none",
                        backgroundColor: pin.length > i ? "transparent" : "var(--surface-hover)",
                        boxShadow: pin.length > i ? "0 0 10px rgba(240,185,92,0.5)" : "none",
                      }}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-4 place-items-center">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <button
                      key={n}
                      onClick={() => press(String(n))}
                      disabled={loading}
                      className="w-14 h-14 rounded-full bg-[var(--surface-hover)] font-mono text-lg font-medium transition-transform active:scale-90 hover:brightness-110"
                    >
                      {n}
                    </button>
                  ))}
                  <button onClick={backspace} disabled={loading} className="w-14 h-14 rounded-full flex items-center justify-center text-[var(--text-muted)] transition-transform active:scale-90">
                    ⌫
                  </button>
                  <button
                    onClick={() => press("0")}
                    disabled={loading}
                    className="w-14 h-14 rounded-full bg-[var(--surface-hover)] font-mono text-lg font-medium transition-transform active:scale-90 hover:brightness-110"
                  >
                    0
                  </button>
                  <div className="w-14 h-14 flex items-center justify-center">
                    {loading && <span className="text-[var(--accent)] text-xs">...</span>}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}