// Throwaway style tests: the same moment in three looks, so Jordan can pick one.
// Not part of the video, so colors live here instead of in a theme.
// Render: npx.cmd remotion still videos/avro-arrow/style-tests/index.tsx <id> out/<name>.png
import { AbsoluteFill, Composition, registerRoot } from "remotion";

const W = 1920;
const H = 1080;

// Arrow seen from above, in feet: nose at 0,0, tail at y=77, wingtips at x=+-25.
const HALF: [number, number][] = [
  [0, 0], [1, 5], [2.1, 11], [2.7, 18], [4.9, 21], [5.3, 27], [13, 41.5],
  [12.6, 43], [25, 64], [25, 68], [5.2, 64.5], [5, 71], [3.8, 73.5], [0.7, 73.5], [0, 77],
];
const outline = [...HALF, ...HALF.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
const PLANE = `M${outline.map((p) => p.join(",")).join("L")}Z`;
const DETAILS = [
  "M-1.3,11L0,8L1.3,11L1.2,18L-1.2,18Z", // cockpit
  "M0,36L0.6,60L0.5,77L-0.5,77L-0.6,60Z", // tail fin
  "M5.3,27L5.2,64.5M-5.3,27L-5.2,64.5", // wing roots
  "M7,62L23.5,65.2M-7,62L-23.5,65.2", // control surfaces
  "M13,41.5L15,66.2M-13,41.5L-15,66.2",
  "M0.7,73.5L0.7,68L4.4,68L4.4,72M-0.7,73.5L-0.7,68L-4.4,68L-4.4,72", // engines
].join("");

const Drafting = () => {
  const ink = "#33404a";
  const lines = (
    <g transform="translate(700 118) scale(10.6)" fill="none" stroke={ink} strokeWidth={0.24} strokeLinejoin="round">
      <path d={PLANE} />
      <path d={DETAILS} strokeWidth={0.14} />
      <path d="M0,-5V82M-29,68H29" strokeWidth={0.08} strokeDasharray="2 0.6 0.4 0.6" />
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#e9dfc8" }}>
      <svg width={W} height={H}>
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40,0H0V40" fill="none" stroke="#8fa3a3" strokeWidth="1" opacity="0.28" />
          </pattern>
          <filter id="pencil"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="4" /><feDisplacementMap in="SourceGraphic" scale="4" /></filter>
          <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="8" /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.15  0 0 0 0.5 -0.17" /></filter>
          <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26" /></filter>
          <mask id="kept"><rect width={W} height={H} fill="#fff" /><path d="M1040,470L690,560L770,650L560,740L640,830L420,1000H1100Z" fill="#111" filter="url(#soft)" /></mask>
        </defs>
        <rect width={W} height={H} fill="url(#grid)" />
        <g filter="url(#pencil)">
          <g mask="url(#kept)">{lines}</g>
          <g stroke={ink} strokeWidth="2" fill="none">
            <path d="M435,1000H965M435,985V1015M965,985V1015M330,118V942M315,118H345M315,942H345" />
          </g>
          {/* eraser strokes and crumbs */}
          <g stroke="#f4ecd9" strokeWidth="38" strokeLinecap="round" opacity="0.28" fill="none">
            <path d="M700,690L930,610M660,770L960,680M640,850L950,760" />
          </g>
          <g fill="#b98d80">
            {Array.from({ length: 26 }, (_, i) => (
              <ellipse key={i} cx={690 + ((i * 97) % 330)} cy={640 + ((i * 61) % 290)} rx={3 + (i % 4)} ry={2} transform={`rotate(${i * 37} ${690 + ((i * 97) % 330)} ${640 + ((i * 61) % 290)})`} />
            ))}
          </g>
        </g>
        <g fontFamily="Consolas, monospace" fontSize="24" fill={ink}>
          <text x="700" y="1040" textAnchor="middle">50 FT</text>
          <text x="300" y="530" textAnchor="middle" transform="rotate(-90 300 530)">77 FT 9 IN</text>
        </g>
        <g transform="translate(1210 190) rotate(1.2)">
          <rect x="8" y="12" width="540" height="650" fill="#6d5c3d" opacity="0.25" />
          <rect width="540" height="650" fill="#f8f2e3" />
          <g fontFamily="Consolas, monospace" fill={ink}>
            <text x="40" y="70" fontSize="30" fontWeight="700">CF-105 ARROW</text>
            <text x="40" y="105" fontSize="22">Who paid for it?</text>
            <path d="M40,130H500M40,330H500" stroke={ink} strokeWidth="2" />
            <text x="40" y="180" fontSize="24">Spent on development</text>
            <text x="500" y="280" fontSize="64" fontWeight="700" textAnchor="end">$384,000,000</text>
            <text x="40" y="380" fontSize="24">Sold for scrap, per pound</text>
          </g>
          <text x="500" y="535" fontFamily="'Times New Roman', serif" fontSize="170" fontWeight="700" fill="#b3261e" textAnchor="end">6.5¢</text>
          <text x="40" y="615" fontFamily="Consolas, monospace" fontSize="20" fill={ink}>Hamilton, Ontario, 1959</text>
        </g>
        <rect width={W} height={H} filter="url(#paper)" />
      </svg>
    </AbsoluteFill>
  );
};

const Print = () => (
  <AbsoluteFill style={{ backgroundColor: "#f1e6cc" }}>
    <svg width={W} height={H}>
      <defs>
        <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="7" cy="7" r="3.6" fill="#17394a" /></pattern>
        <pattern id="smallDots" width="1.1" height="1.1" patternUnits="userSpaceOnUse"><circle cx="0.55" cy="0.55" r="0.27" fill="#17394a" /></pattern>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" /><feColorMatrix values="0 0 0 0 0.95  0 0 0 0 0.9  0 0 0 0 0.8  0 0 0 1.6 -0.85" /></filter>
      </defs>
      <circle cx="1290" cy="500" r="430" fill="#e2572f" />
      <path d="M0,820L1920,640V1080H0Z" fill="#2f7f86" />
      <path d="M0,820L1920,640V760L0,960Z" fill="url(#dots)" opacity="0.45" />
      <g transform="translate(1650 90) rotate(38) scale(12.5)">
        <path d={PLANE} fill="#17394a" transform="translate(0.9 0.7)" opacity="0.55" />
        <path d={PLANE} fill="#f8f1de" />
        <path d="M0,0L-1,5L-2.1,11L-2.7,18L-4.9,21L-5.3,27L-13,41.5L-12.6,43L-25,64L-25,68L-5.2,64.5L-5,71L0,77Z" fill="url(#smallDots)" opacity="0.5" />
        <path d={DETAILS} fill="none" stroke="#17394a" strokeWidth="0.3" />
      </g>
      <g fontFamily="'Franklin Gothic Medium', 'Arial Narrow', sans-serif" fill="#17394a">
        <text x="100" y="170" fontSize="44" letterSpacing="6">FOR SALE, 1959</text>
        <text x="86" y="430" fontSize="290" fontWeight="700">6.5¢</text>
        <text x="100" y="520" fontSize="76">A POUND</text>
      </g>
      <g fontFamily="'Franklin Gothic Medium', 'Arial Narrow', sans-serif" fill="#f8f1de">
        <text x="100" y="985" fontSize="72">COST TO DEVELOP: $384,000,000</text>
      </g>
      <rect width={W} height={H} filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);

const Control = () => {
  const g = "#7be0b0";
  return (
    <AbsoluteFill style={{ backgroundColor: "#07110f" }}>
      <svg width={W} height={H}>
        <defs>
          <radialGradient id="scope"><stop offset="0" stopColor="#12382d" /><stop offset="1" stopColor="#081a15" /></radialGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <circle cx="660" cy="540" r="490" fill="#1c2624" />
        <circle cx="660" cy="540" r="462" fill="url(#scope)" />
        <g fill="none" stroke={g} opacity="0.3">
          {[115, 230, 345, 460].map((r) => <circle key={r} cx="660" cy="540" r={r} />)}
          <path d="M200,540H1120M660,80V1000" />
        </g>
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} d="M660,540L660,80A460,460 0 0 1 684.1,80.6Z" fill={g} opacity={0.32 - i * 0.013} transform={`rotate(${62 - i * 3} 660 540)`} />
        ))}
        <g transform="translate(660 230) scale(8)" filter="url(#glow)" fill="none" stroke={g} strokeWidth="0.28"><path d={PLANE} /><path d={DETAILS} strokeWidth="0.16" /></g>
        <g fontFamily="Consolas, monospace" fill={g}>
          <text x="1250" y="210" fontSize="30" opacity="0.75">CF-105 ARROW / 1959</text>
          <path d="M1250,240H1810M1250,560H1810" stroke={g} opacity="0.35" />
          <text x="1250" y="310" fontSize="28" opacity="0.75">SPENT ON DEVELOPMENT</text>
          <text x="1250" y="420" fontSize="84" fontWeight="700">$384,000,000</text>
          <text x="1250" y="630" fontSize="28" opacity="0.75">SCRAP VALUE PER POUND</text>
        </g>
        <text x="1240" y="800" fontFamily="Consolas, monospace" fontSize="180" fontWeight="700" fill="#ff6a4d" filter="url(#glow)">6.5¢</text>
      </svg>
    </AbsoluteFill>
  );
};

const LOOKS = { "drafting-table": Drafting, "fifties-print": Print, "control-room": Control };

const StyleTests = () => (
  <>
    {Object.entries(LOOKS).map(([id, component]) => (
      <Composition key={id} id={id} component={component} width={W} height={H} fps={30} durationInFrames={1} />
    ))}
  </>
);

registerRoot(StyleTests);
