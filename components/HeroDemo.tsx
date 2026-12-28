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

      <div className="mb-6 overflow-hidden rounded-2xl border border-[#2A3042] bg-[#0C0F18]">
        <svg
          viewBox="0 0 400 200"
          width="100%"
          height="200"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Example camera frame: a plastic bottle detected next to a can and crumpled paper"
        >
          <defs>
            <linearGradient id="hd-fl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1B2236" />
              <stop offset="1" stopColor="#0C0F18" />
            </linearGradient>
            <linearGradient id="hd-bt" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7DD3FC" stopOpacity=".75" />
              <stop offset=".5" stopColor="#E0F2FE" stopOpacity=".55" />
              <stop offset="1" stopColor="#38BDF8" stopOpacity=".7" />
            </linearGradient>
            <linearGradient id="hd-cn" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#8A90A8" />
              <stop offset=".45" stopColor="#E4E7F2" />
              <stop offset="1" stopColor="#70768F" />
            </linearGradient>
          </defs>
          <rect width="400" height="200" fill="url(#hd-fl)" />
          <rect y="168" width="400" height="32" fill="#10131E" />
          <ellipse cx="150" cy="176" rx="46" ry="6" fill="#000" opacity=".4" />
          <ellipse cx="292" cy="176" rx="30" ry="5" fill="#000" opacity=".4" />
          <ellipse cx="354" cy="178" rx="24" ry="4" fill="#000" opacity=".4" />
          <rect x="143" y="30" width="14" height="14" rx="3" fill="#22D3EE" />
          <path
            d="M138 46h24c10 6 20 16 20 30v90c0 6-4 10-10 10h-44c-6 0-10-4-10-10V76c0-14 10-24 20-30z"
            fill="url(#hd-bt)"
            stroke="#BAE6FD"
            strokeWidth="1.5"
          />
          <rect x="120" y="96" width="60" height="34" fill="#8B5CF6" opacity=".85" />
          <path d="M128 112h44M128 120h30" stroke="#EDE9FE" strokeWidth="3" strokeLinecap="round" />
          <rect x="262" y="104" width="60" height="64" rx="8" fill="url(#hd-cn)" />
          <ellipse cx="292" cy="104" rx="30" ry="6" fill="#B7BCD0" />
          <rect x="262" y="124" width="60" height="18" fill="#C23A5A" opacity=".85" />
          <path d="M335 150l16-14 18 8 8 18-6 14-24 4-14-12z" fill="#D8D2C4" />
          <path d="M351 136l-6 20 18-6zM369 144l-18 12 18 20z" fill="#B9B2A2" />
          <g fill="none" stroke="#22D3EE" strokeWidth="2.5">
            <path d="M106 22h18M106 22v18" />
            <path d="M194 22h-18M194 22v18" />
            <path d="M106 176h18M106 176v-18" />
            <path d="M194 176h-18M194 176v-18" />
          </g>
          <rect x="106" y="22" width="88" height="154" fill="#22D3EE" fillOpacity=".08" />
          <rect x="106" y="3" width="112" height="19" rx="4" fill="#22D3EE" />
          <text x="114" y="17" fontSize="12" fontWeight="700" fill="#07080D">
            Plastic 92%
          </text>
        </svg>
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
