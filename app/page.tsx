"use client";

import { useEffect, useRef, useState } from "react";
import {
  setAmbientVolume,
  startAmbientSound,
  type SoundType,
} from "./lib/ambientAudio";

type Sound = {
  id: SoundType;
  label: string;
};

const SOUNDS: Sound[] = [
  { id: "rain", label: "Rain" },
  { id: "waves", label: "Waves" },
  { id: "coffee", label: "Coffee Shop" },
  { id: "wind", label: "Wind" },
];

function SoundIcon({ id, className }: { id: SoundType; className?: string }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none" as const,
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
  };

  if (id === "rain") {
    return (
      <svg {...common}>
        <path d="M12 3c3 3.6 5 6.4 5 8.8a5 5 0 1 1-10 0C7 9.4 9 6.6 12 3z" />
        <path d="M9 18.5 8 21M12 18.5l-1 2.5M15 18.5l-1 2.5" />
      </svg>
    );
  }

  if (id === "waves") {
    return (
      <svg {...common}>
        <path d="M2 9c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0 3.2 1.6 4.8 0" />
        <path d="M2 15c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0 3.2 1.6 4.8 0" opacity={0.5} />
      </svg>
    );
  }

  if (id === "coffee") {
    return (
      <svg {...common}>
        <path d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8z" />
        <path d="M16 9.5h1.2a2.3 2.3 0 0 1 0 4.6H16" />
        <path d="M8.5 3.5c0 .9-1 .9-1 1.8M12.5 3.5c0 .9-1 .9-1 1.8" opacity={0.6} />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path d="M3 8h11.5a2.25 2.25 0 1 0-2.25-2.25" />
      <path d="M3 12.5h15.5a2.25 2.25 0 1 1-2.25 2.25" />
      <path d="M3 17h8.5" opacity={0.6} />
    </svg>
  );
}

type Task = {
  id: string;
  text: string;
  done: boolean;
};

const TASKS_STORAGE_KEY = "focusvibe:tasks";
const POMODORO_SECONDS = 25 * 60;
const RING_RADIUS = 45;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500">
      <span className="h-3 w-[3px] rounded-full bg-cyan-400/70" />
      {children}
    </h2>
  );
}

function PomodoroTimer() {
  const [remaining, setRemaining] = useState(POMODORO_SECONDS);
  const [running, setRunning] = useState(false);
  const endTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;

    const tick = () => {
      const endTime = endTimeRef.current;
      if (endTime === null) return;
      const secondsLeft = Math.max(0, Math.round((endTime - Date.now()) / 1000));
      setRemaining(secondsLeft);
      if (secondsLeft === 0) setRunning(false);
    };

    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [running]);

  function start() {
    if (running) return;
    const base = remaining === 0 ? POMODORO_SECONDS : remaining;
    endTimeRef.current = Date.now() + base * 1000;
    setRemaining(base);
    setRunning(true);
  }

  function pause() {
    setRunning(false);
  }

  function reset() {
    setRunning(false);
    endTimeRef.current = null;
    setRemaining(POMODORO_SECONDS);
  }

  const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
  const seconds = String(remaining % 60).padStart(2, "0");
  const progress = 1 - remaining / POMODORO_SECONDS;
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <div className="flex flex-col items-center gap-6 rounded-lg border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm sm:p-8">
      <div className="relative h-36 w-36 sm:h-40 sm:w-40">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={RING_RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="4"
          />
          <circle
            cx="50"
            cy="50"
            r={RING_RADIUS}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-300 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-medium tabular-nums text-slate-100 sm:text-4xl">
            {minutes}:{seconds}
          </span>
          <span className="mt-1 text-[10px] uppercase tracking-[0.25em] text-slate-500">
            {running ? "focusing" : remaining === 0 ? "done" : "paused"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          onClick={start}
          disabled={running}
          className="flex items-center gap-2 rounded-md border border-cyan-400/25 bg-cyan-400/[0.08] px-4 py-2 text-sm text-cyan-300 transition-colors hover:bg-cyan-400/[0.14] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-cyan-400/[0.08]"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
            <path d="M8 5v14l11-7z" />
          </svg>
          Start
        </button>
        <button
          onClick={pause}
          disabled={!running}
          className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition-colors hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white/[0.03]"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
          Pause
        </button>
        <button
          onClick={reset}
          className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition-colors hover:bg-white/[0.06]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
          >
            <path d="M3 12a9 9 0 1 1 3 6.7" />
            <path d="M3 21v-6h6" />
          </svg>
          Reset
        </button>
      </div>
    </div>
  );
}

function SoundCard({ sound }: { sound: Sound }) {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(60);
  const graphRef = useRef<ReturnType<typeof startAmbientSound> | null>(null);

  useEffect(() => {
    return () => {
      graphRef.current?.dispose();
      graphRef.current = null;
    };
  }, []);

  function toggle() {
    if (playing) {
      graphRef.current?.dispose();
      graphRef.current = null;
      setPlaying(false);
    } else {
      graphRef.current = startAmbientSound(sound.id, volume);
      setPlaying(true);
    }
  }

  function handleVolumeChange(next: number) {
    setVolume(next);
    if (graphRef.current) {
      setAmbientVolume(graphRef.current, sound.id, next);
    }
  }

  return (
    <div
      className={`rounded-lg border p-4 backdrop-blur-sm transition-colors duration-300 ${
        playing
          ? "border-cyan-400/30 bg-cyan-400/[0.04]"
          : "border-white/10 bg-white/[0.03] hover:border-white/20"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <SoundIcon
            id={sound.id}
            className={`h-4 w-4 ${playing ? "text-cyan-300" : "text-slate-500"}`}
          />
          <span className="text-sm text-slate-300">{sound.label}</span>
        </div>
        <button
          onClick={toggle}
          aria-pressed={playing}
          aria-label={`${playing ? "Pause" : "Play"} ${sound.label}`}
          className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors duration-300 ${
            playing
              ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-300"
              : "border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.06]"
          }`}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 translate-x-[1px]">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2.5">
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-3.5 w-3.5 shrink-0 text-slate-600"
        >
          <path d="M3 10v4h4l5 5V5L7 10H3z" />
        </svg>
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => handleVolumeChange(Number(e.target.value))}
          disabled={!playing}
          aria-label={`${sound.label} volume`}
          className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-cyan-400 disabled:cursor-not-allowed disabled:opacity-30"
        />
        <span className="w-7 shrink-0 text-right text-[11px] tabular-nums text-slate-600">
          {volume}
        </span>
      </div>
    </div>
  );
}

function FocusTaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(TASKS_STORAGE_KEY);
      if (stored) setTasks(JSON.parse(stored));
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, hydrated]);

  function addTask() {
    const text = input.trim();
    if (!text) return;
    setTasks((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text, done: false },
    ]);
    setInput("");
  }

  function toggleTask(id: string) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm">
      <div className="mb-4 flex items-center justify-between">
        <SectionLabel>Focus Tasks</SectionLabel>
        {tasks.length > 0 && (
          <span className="text-[11px] text-slate-500">
            {remaining} remaining
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="Add a micro-task..."
          className="flex-1 rounded-md border border-white/10 bg-black/20 px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 outline-none transition-colors focus:border-cyan-400/40"
        />
        <button
          onClick={addTask}
          className="rounded-md border border-cyan-400/25 bg-cyan-400/[0.08] px-4 py-2.5 text-sm text-cyan-300 transition-colors hover:bg-cyan-400/[0.14]"
        >
          Add
        </button>
      </div>

      <ul className="mt-3 flex flex-col gap-1.5">
        {tasks.length === 0 && (
          <li className="rounded-md border border-dashed border-white/10 px-4 py-6 text-center text-sm text-slate-600">
            No tasks yet. What are you focusing on?
          </li>
        )}
        {tasks.map((task) => (
          <li
            key={task.id}
            className="group flex items-center gap-3 rounded-md border border-white/5 bg-white/[0.02] px-3.5 py-2.5 transition-colors hover:border-white/10"
          >
            <button
              onClick={() => toggleTask(task.id)}
              aria-label={task.done ? "Mark incomplete" : "Mark complete"}
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                task.done
                  ? "border-cyan-400/50 bg-cyan-400/20 text-cyan-300"
                  : "border-white/20 text-transparent hover:border-white/40"
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-3 w-3">
                <path
                  d="M20 6L9 17l-5-5"
                  stroke="currentColor"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <span
              className={`flex-1 text-sm transition-colors ${
                task.done ? "text-slate-600 line-through" : "text-slate-300"
              }`}
            >
              {task.text}
            </span>
            <button
              onClick={() => deleteTask(task.id)}
              aria-label="Delete task"
              className="shrink-0 rounded p-1 text-slate-600 opacity-0 transition-all hover:bg-red-400/10 hover:text-red-400 group-hover:opacity-100"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen flex-1 bg-slate-950 bg-[radial-gradient(ellipse_at_top,_rgba(56,189,238,0.06),transparent_60%)]">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-16">
        <header className="flex flex-col items-center gap-2 text-center">
          <span className="text-[10px] uppercase tracking-[0.35em] text-slate-600">
            focus session
          </span>
          <h1 className="text-2xl font-medium tracking-tight text-slate-100 sm:text-3xl">
            focus<span className="text-cyan-400">vibe</span>
            <span className="text-cyan-400 animate-pulse">_</span>
          </h1>
        </header>

        <section>
          <PomodoroTimer />
        </section>

        <section>
          <SectionLabel>Ambient Sounds</SectionLabel>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SOUNDS.map((sound) => (
              <SoundCard key={sound.id} sound={sound} />
            ))}
          </div>
        </section>

        <section>
          <FocusTaskList />
        </section>
      </main>
    </div>
  );
}
