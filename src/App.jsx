import { useCallback, useEffect, useRef, useState } from "react";
import { NAME, ROLE, EMAIL, LINKS } from "./config";

const STEPS = [
  "Opening a blank file",
  "Sketching layouts",
  "Picking fonts",
  "Arguing about padding",
  "Writing project descriptions",
  "Resizing screenshots",
  "Rewriting the bio",
  "Fixing one last bug",
  "Compressing images",
  "Final polish",
  "Done",
];

const START = { speed: 38, width: 30 };
const HINT = "Press space or tap to stop the marker in the yellow zone.";
const rand = (w) => 4 + Math.random() * (92 - w);
const fresh = () => ({
  pos: 0, dir: 1, speed: START.speed, progress: 0,
  zone: { start: 35, width: START.width },
});

export default function App() {
  const [pos, setPos] = useState(0);
  const [progress, setProgress] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [zone, setZone] = useState(fresh().zone);
  const [msg, setMsg] = useState(HINT);

  const g = useRef(fresh());
  const done = progress >= 100;

  useEffect(() => {
    if (done) return;
    let raf, last = performance.now();
    const tick = (t) => {
      const s = g.current;
      s.pos += s.dir * s.speed * ((t - last) / 1000);
      last = t;
      if (s.pos >= 100) { s.pos = 100; s.dir = -1; }
      if (s.pos <= 0) { s.pos = 0; s.dir = 1; }
      setPos(s.pos);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [done]);

  const press = useCallback(() => {
    const s = g.current;
    if (s.progress >= 100) return;
    const hit = s.pos >= s.zone.start && s.pos <= s.zone.start + s.zone.width;
    if (hit) {
      s.progress = Math.min(100, s.progress + 10);
      s.speed = Math.min(55, s.speed + 1.5);
      const width = Math.max(14, s.zone.width - 1);
      s.zone = { start: rand(width), width };
      s.streak = (s.streak || 0) + 1;
      s.best = Math.max(s.best || 0, s.streak);
      setZone(s.zone);
      setMsg(s.progress >= 100 ? "" : "Nice. Loading…");
    } else {
      s.progress = Math.max(0, s.progress - 3);
      s.streak = 0;
      setMsg("Missed. Progress slipped.");
    }
    setStreak(s.streak);
    setBest(s.best || 0);
    setProgress(s.progress);
  }, []);

  const reset = useCallback(() => {
    const keepBest = g.current.best || 0;
    g.current = { ...fresh(), best: keepBest, streak: 0 };
    setZone(g.current.zone);
    setProgress(0);
    setStreak(0);
    setPos(0);
    setMsg(HINT);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== "Space" || e.repeat) return;
      e.preventDefault();
      if (g.current.progress >= 100) reset();
      else press();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, reset]);

  return (
    <main className="page">
      <div className="tape" aria-hidden="true" />
      <header className="head">
        <h1>{NAME}</h1>
        <p>{ROLE}. Portfolio loading…</p>
      </header>

      <section className="game" aria-label="Waiting game">
        <div className="load">
          <div className="load-row">
            <span>{STEPS[Math.floor(progress / 10)]}</span>
            <strong>{progress}%</strong>
          </div>
          <div className="bar" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100">
            <div className="fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {done ? (
          <div className="win">
            <h2>100%. Just kidding.</h2>
            <p>The real site isn't ready yet. Thanks for waiting, though.</p>
            <button onClick={reset}>Play again</button>
          </div>
        ) : (
          <div
            className="track"
            role="button"
            aria-label="Stop the marker"
            onPointerDown={(e) => { e.preventDefault(); press(); }}
          >
            <span className="zone" style={{ left: `${zone.start}%`, width: `${zone.width}%` }} />
            <span className="marker" style={{ left: `${pos}%` }} />
          </div>
        )}

        <p className="msg" aria-live="polite">{msg}</p>
        <p className="score">Streak {streak} · Best {best}</p>
      </section>

      <footer className="foot">
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        {LINKS.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
        ))}
      </footer>
    </main>
  );
}