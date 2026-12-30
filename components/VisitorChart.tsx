"use client";

import { useState } from "react";

const label = (day: string, long = false) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short", ...(long ? { weekday: "long" } : {}) });

export default function VisitorChart({ data }: { data: { day: string; n: number }[] }) {
  const [range, setRange] = useState(14);
  const [at, setAt] = useState<number | null>(null);
  const days = data.slice(-range);
  const max = Math.max(1, ...days.map((d) => d.n));
  const sum = days.reduce((a, d) => a + d.n, 0);
  const cur = at === null ? null : days[at];

  return (
    <section className="rounded-2xl border border-line bg-panel/80 p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-tight">Visitors per day</h2>
          <p className="mt-1 text-white/65" aria-live="polite">
            {cur ? `${label(cur.day, true)}: ${cur.n} ${cur.n === 1 ? "visitor" : "visitors"}` : `${sum} in ${range} days, busiest day ${days.some((d) => d.n) ? max : 0}`}
          </p>
        </div>
        <div className="flex gap-1 rounded-2xl bg-ink p-1" role="group" aria-label="Range">
          {[7, 14, 30].map((r) => (
            <button key={r} aria-pressed={range === r} onClick={() => { setRange(r); setAt(null); }} className={`min-h-11 rounded-xl px-4 text-sm font-semibold transition-colors ${range === r ? "bg-accent text-white" : "text-white/60 hover:text-white"}`}>{r} days</button>
          ))}
        </div>
      </div>
      <div className="flex h-52 items-end gap-1 sm:gap-2" onPointerLeave={() => setAt(null)}>
        {days.map((d, i) => (
          <button key={d.day} aria-label={`${label(d.day)}: ${d.n}`} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => setAt(i)} className="group flex h-full min-w-0 flex-1 flex-col justify-end">
            <span className={`w-full rounded-t-md bg-gradient-to-t from-accent to-accent2 transition-[height,opacity] duration-500 ${at === null || at === i ? "" : "opacity-40"}`} style={{ height: d.n ? `${(d.n / max) * 100}%` : "3px", ...(d.n ? {} : { opacity: 0.25 }) }} />
          </button>
        ))}
      </div>
      <div className="mt-3 flex justify-between text-sm text-white/55"><span>{label(days[0].day)}</span><span>{label(days[days.length - 1].day)}</span></div>
    </section>
  );
}
