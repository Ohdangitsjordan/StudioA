// YouTube thumbnail (1280x720): the Arrow half rubbed out.
// Render: npx.cmd remotion still videos/avro-arrow/thumbnail.tsx thumbnail out/avro-arrow-thumbnail.png
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { DETAILS, PLANE } from "./arrow-drawing.ts";

// Maple leaf, centred on 0,0 and about 4000 units tall.
const LEAF = "M-90,2030l45-863a95,95 0 0 0-111-98l-859,151 116-320a65,65 0 0 0-20-73l-941-762 212-99a65,65 0 0 0 34-79l-186-572 542,115a65,65 0 0 0 73-38l105-247 423,454a65,65 0 0 0 111-57l-204-1052 327,189a65,65 0 0 0 91-27l332-652 332,652a65,65 0 0 0 91,27l327-189-204,1052a65,65 0 0 0 111,57l423-454 105,247a65,65 0 0 0 73,38l542-115-186,572a65,65 0 0 0 34,79l212,99-941,762a65,65 0 0 0-20,73l116,320-859-151a95,95 0 0 0-111,98l45,863z";

const Thumbnail = () => (
  <AbsoluteFill style={{ backgroundColor: "#e9dfc8" }}>
    <svg width={1280} height={720}>
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40,0H0V40" fill="none" stroke="#8fa3a3" opacity="0.4" /></pattern>
        <filter id="pencil"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="4" /><feDisplacementMap in="SourceGraphic" scale="5" /></filter>
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16" /></filter>
        <mask id="kept"><rect width="1280" height="720" fill="#fff" /><path d="M560,-40L470,120L560,210L430,330L540,430L400,560L470,760H1280V-40Z" fill="#1c1c1c" filter="url(#soft)" /></mask>
      </defs>
      <rect width="1280" height="720" fill="url(#grid)" />
      <g mask="url(#kept)"><g filter="url(#pencil)">
        <g transform="translate(552 24) rotate(14) scale(8.8)" stroke="#1f2a33" strokeLinejoin="round">
          <path d={PLANE} fill="#cfd3cb" strokeWidth="0.95" />
          <path d={DETAILS} fill="none" strokeWidth="0.45" />
        </g>
        <path d={LEAF} transform="translate(338 462) rotate(14) scale(0.031)" fill="#b3261e" />
      </g></g>
      <g stroke="#f6efdf" strokeWidth="46" strokeLinecap="round" opacity="0.6"><path d="M470,300L700,235M430,420L700,340M400,540L640,470" /></g>
      <g transform="translate(655 170) rotate(-28)">
        <rect x="6" y="10" width="190" height="96" rx="14" fill="#6d5c3d" opacity="0.35" />
        <rect width="190" height="96" rx="14" fill="#d98a80" />
        <rect x="80" width="110" height="96" rx="10" fill="#2f4d63" />
      </g>
      <g fill="#c4776c">
        {Array.from({ length: 22 }, (_, i) => {
          const x = 440 + ((i * 83) % 270);
          const y = 300 + ((i * 67) % 215);
          return <ellipse key={i} cx={x} cy={y} rx={6 + (i % 4) * 2} ry={4} transform={`rotate(${i * 41} ${x} ${y})`} />;
        })}
      </g>
      <text x="1240" y="640" textAnchor="end" fontFamily="'Franklin Gothic Medium', 'Arial Narrow', sans-serif" fontWeight="700" fontSize="168" fill="#b3261e">ERASED</text>
    </svg>
  </AbsoluteFill>
);

const Root = () => <Composition id="thumbnail" component={Thumbnail} width={1280} height={720} fps={30} durationInFrames={1} />;

registerRoot(Root);
