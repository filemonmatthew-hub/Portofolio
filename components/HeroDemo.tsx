// Illustrative classifier card for the hero. The numbers are an example, not a measured result.
export default function HeroDemo() {
  const bars = [
    { label: "Plastic", pct: 92, strong: true },
    { label: "Paper", pct: 6, strong: false },
    { label: "Metal", pct: 2, strong: false },
  ];
  return (
    <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-[#141826] to-[#0C0F18] p-6 shadow-[0_40px_90px_-30px_rgba(139,92,246,0.45)] transition-all duration-300 hover:-translate-y-2 hover:rotate-[-0.6deg] hover:shadow-[0_50px_100px_-30px_rgba(34,211,238,0.45)]">
      <div className="mb-5 flex items-center justify-between text-sm text-muted">
        <span className="flex gap-2">
          <i className="block h-3 w-3 rounded-full bg-[#FF6B6B]" />
          <i className="block h-3 w-3 rounded-full bg-[#F5C451]" />
          <i className="block h-3 w-3 rounded-full bg-[#4ADE80]" />
        </span>
        <span>waste-classifier · example</span>
      </div>

      <div className="relative mb-6 aspect-[3/2] overflow-hidden rounded-2xl border border-[#2A3042] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/waste-demo.png"
          alt="Example photo: a crushed plastic bottle detected by the classifier"
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden
          className="absolute left-[7%] top-[19%] h-[64%] w-[88%] rounded-md border-2 border-accent2 bg-accent2/10"
        >
          <span className="absolute -top-[1.55rem] -left-0.5 rounded-t bg-accent2 px-2.5 py-1 text-xs font-bold text-ink">
            Plastic 92%
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3.5 text-[15px]">
        {bars.map((b) => (
          <div key={b.label}>
            <div className="mb-1.5 flex justify-between">
              <span>{b.label}</span>
              <span className={b.strong ? "font-bold text-accent2" : "text-muted"}>{b.pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-[#1B2030]">
              <div
                className={`bar h-2 rounded-full ${
                  b.strong ? "bg-gradient-to-r from-accent to-accent2" : "bg-[#4A5273]"
                }`}
                style={{ width: `${b.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-muted">Illustrative numbers, not a measured result.</p>
    </div>
  );
}
