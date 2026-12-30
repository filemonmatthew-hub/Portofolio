"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const TARGET_VOLUME = 0.3;
const STORAGE_KEY = "portfolio-sound";

// The home page and the admin area do not use this button: home has its own, admin has none.
export default function SoundToggle() {
  const path = usePathname();
  return path === "/" || path.startsWith("/admin") ? null : <SoundButton />;
}

function SoundButton() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const fadeTo = useCallback((to: number, done?: () => void) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeRef.current) window.clearInterval(fadeRef.current);
    fadeRef.current = window.setInterval(() => {
      const step = to > audio.volume ? 0.02 : -0.02;
      const next = Math.min(1, Math.max(0, audio.volume + step));
      audio.volume = next;
      if (Math.abs(next - to) < 0.021) {
        audio.volume = to;
        if (fadeRef.current) window.clearInterval(fadeRef.current);
        done?.();
      }
    }, 40);
  }, []);

  const start = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return false;
    try {
      audio.volume = 0;
      await audio.play();
      fadeTo(TARGET_VOLUME);
      setPlaying(true);
      try {
        localStorage.setItem(STORAGE_KEY, "on");
      } catch {}
      return true;
    } catch {
      return false;
    }
  }, [fadeTo]);

  const stop = useCallback(() => {
    fadeTo(0, () => audioRef.current?.pause());
    setPlaying(false);
    try {
      localStorage.setItem(STORAGE_KEY, "off");
    } catch {}
  }, [fadeTo]);

  // If the visitor turned sound on before, resume at their first interaction
  // (browsers block audio until the user touches the page).
  useEffect(() => {
    let wasOn = false;
    try {
      wasOn = localStorage.getItem(STORAGE_KEY) === "on";
    } catch {}
    if (!wasOn) return;
    const resume = () => {
      start();
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
    window.addEventListener("pointerdown", resume);
    window.addEventListener("keydown", resume);
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
  }, [start]);

  useEffect(
    () => () => {
      if (fadeRef.current) window.clearInterval(fadeRef.current);
    },
    [],
  );

  return (
    <>
      <audio ref={audioRef} src="/audio/warm-spot.mp3" loop preload="none" />
      <button
        onClick={() => (playing ? stop() : start())}
        aria-pressed={playing}
        aria-label={playing ? "Turn background music off" : "Turn background music on"}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full border border-line bg-panel/80 px-4 py-2.5 text-sm backdrop-blur-xl transition-all hover:border-accent hover:shadow-[0_0_24px_rgba(139,92,246,0.35)]"
      >
        {playing ? (
          <Volume2 className="h-4 w-4 text-accent2" />
        ) : (
          <VolumeX className="h-4 w-4 text-muted" />
        )}
        <span className="flex h-4 items-end gap-[3px]" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`w-[3px] rounded-full bg-gradient-to-t from-accent to-accent2 ${
                playing ? "eq-bar" : "h-1 opacity-40"
              }`}
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </span>
        <span className="font-mono text-xs text-muted">{playing ? "Sound on" : "Sound off"}</span>
      </button>
    </>
  );
}
