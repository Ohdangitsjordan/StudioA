// The control room look: green lines on black, steady and exact.
import { Easing } from "remotion";
import { DETAILS, GEAR, PLANE, SIDE } from "../../videos/avro-arrow/arrow-drawing.ts";
import type { SceneProps } from "../lib/scenes-schema.ts";
import { curve, pointAlong, toPath, type Point } from "../lib/strokes.ts";
import type { Theme } from "../themes/theme.ts";
import { drawn, mix, Stage, steady, useMotion, useUrl } from "./Stage.tsx";

type Themed = { theme: Theme };
const SWEEP_SECONDS = 5;

// A round radar screen centred on 0,0, with its sweep line turning.
const Scope: React.FC<Themed> = ({ theme }) => {
  const { now } = useMotion(theme);
  const { colors } = theme;
  return (
    <>
      <circle r="480" fill={colors.muted} opacity="0.7" />
      <circle r="460" fill={colors.card} />
      <g fill="none" stroke={colors.text} opacity="0.25">
        {[115, 230, 345, 458].map((r) => <circle key={r} r={r} />)}
        <path d="M-460,0H460M0,-460V460" />
      </g>
      <g transform={`rotate(${(now / SWEEP_SECONDS) * 360})`}>
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} d="M0,0L0,-460A460,460 0 0 1 24.1,-459.4Z" fill={colors.text} opacity={0.3 - i * 0.012} transform={`rotate(${-3 - i * 3})`} />
        ))}
      </g>
    </>
  );
};

const ArrowLines: React.FC<{ glow: string }> = ({ glow }) => (
  <g filter={glow}>
    <path d={PLANE} strokeWidth="0.3" />
    <path d={DETAILS} strokeWidth="0.17" />
  </g>
);

export const RadarPlane: React.FC<SceneProps<"RadarPlane"> & Themed> = (props) => (
  <Stage look="radar" theme={props.theme}>
    <RadarPlaneArt {...props} />
  </Stage>
);

const RadarPlaneArt: React.FC<SceneProps<"RadarPlane"> & Themed> = ({ cues, text, theme }) => {
  const { isPortrait, now, progress } = useMotion(theme);
  const { url, ref } = useUrl();
  const { colors } = theme;
  // The plane shows only where the sweep has already passed.
  const angle = Math.min(359.9, Math.max(0, now - cues.reveal) * 240);
  const rad = (angle * Math.PI) / 180;
  const parts: { from: Point; cue: number; label: string }[] = [
    { from: [30, 270], cue: cues.engines, label: text.engines },
    { from: [6, -230], cue: cues.crew, label: text.crew },
    { from: [200, 235], cue: cues.wing, label: text.wing },
  ];
  const places: number[] = [290, -230, 60];
  return (
    <g transform={isPortrait ? "translate(540 640)" : "translate(640 540)"}>
      <defs>
        <clipPath id={ref("seen")}>
          <path d={`M0,0V-900A900,900 0 ${angle > 180 ? 1 : 0} 1 ${900 * Math.sin(rad)},${-900 * Math.cos(rad)}Z`} />
        </clipPath>
      </defs>
      <Scope theme={theme} />
      <g clipPath={url("seen")}>
        <g transform="translate(0 -350) scale(9)" fill="none" stroke={colors.text}><ArrowLines glow={url("glow")} /></g>
      </g>
      <text x={isPortrait ? -460 : 560} y={isPortrait ? 640 : -380} fontSize="76" fontWeight="700" opacity={progress(cues.name, 0.2, steady)}>{text.name}</text>
      {parts.map(({ from, cue, label }, i) => {
        const y = isPortrait ? 760 + i * 120 : places[i];
        const bend = 440 - i * 60;
        const line: Point[] = isPortrait ? [from, [bend, from[1]], [bend, y - 16], [-430 + label.length * 32.4, y - 16]] : [from, [470, y], [545, y]];
        return (
          <g key={i}>
            <circle cx={from[0]} cy={from[1]} r={12 * progress(cue, 0.2)} fill={colors.text} />
            <path d={toPath(line)} fill="none" stroke={colors.text} strokeWidth="3" {...drawn(progress(cue, 0.4))} />
            <text x={isPortrait ? -460 : 560} y={isPortrait ? y : y + 18} fontSize="54" opacity={progress(cue + 0.25, 0.2, steady)}>{label}</text>
          </g>
        );
      })}
    </g>
  );
};

export const FirstFlight: React.FC<SceneProps<"FirstFlight"> & Themed> = (props) => (
  <Stage look="radar" theme={props.theme}>
    <FirstFlightArt {...props} />
  </Stage>
);

const FirstFlightArt: React.FC<SceneProps<"FirstFlight"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, now, progress } = useMotion(theme);
  const { url } = useUrl();
  const { colors } = theme;
  const size = isPortrait ? 9.5 : 14;
  const ground = height * (isPortrait ? 0.62 : 0.78);
  const lift = progress(cues.lift, 1.8, Easing.inOut(Easing.quad));
  const gear = 1 - progress(cues.gear, 0.7);
  const roll = progress(0, cues.lift, Easing.in(Easing.quad));
  const x = width * mix(0.66, 0.86, roll) + width * 0.06 * lift;
  return (
    <>
      <path d={`M0,${ground}H${width}`} stroke={colors.text} strokeWidth="3" opacity="0.8" />
      {Array.from({ length: 16 }, (_, i) => {
        const dash = (((i * 200 - now * now * 260) % 3200) + 3200) % 3200;
        return <path key={i} d={`M${dash - 200},${ground + 40}h90`} stroke={colors.text} strokeWidth="5" opacity="0.4" />;
      })}
      <g transform={`translate(${x} ${ground - 7.6 * size - lift * height * 0.2}) rotate(${-9 * lift} ${-40 * size} 0) scale(${-size} ${size})`} fill="none" stroke={colors.text} filter={url("glow")}>
        <path d={SIDE} strokeWidth="0.24" strokeLinejoin="round" transform="translate(0 0)" />
        {GEAR.map(([gx, gy]) => (
          <g key={gx} transform={`translate(${gx} ${gy}) rotate(${-85 * (1 - gear)})`} opacity={gear}>
            <path d="M0,0V4" strokeWidth="0.3" />
            <circle cy="4.6" r="1" strokeWidth="0.24" />
          </g>
        ))}
      </g>
      <g transform={isPortrait ? "translate(80 330)" : "translate(120 190)"}>
        <text fontSize="44" opacity={0.8 * progress(cues.date, 0.2, steady)}>{text.title}</text>
        <text y="90" fontSize={isPortrait ? 84 : 92} fontWeight="700" opacity={progress(cues.date + 0.3, 0.2, steady)}>{text.date}</text>
      </g>
    </>
  );
};

export const SpeedDial: React.FC<SceneProps<"SpeedDial"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, now, progress } = useMotion(theme);
  const { colors } = theme;
  const turn = (mach: number) => -130 + (260 * mach) / 2.2;
  const climb = progress(cues.climb, 2.2, Easing.out(Easing.quad));
  const speed = 1.9 * climb + (climb > 0.6 ? Math.sin(now * 38) * 0.012 : 0);
  return (
    <Stage look="radar" theme={theme}>
      <g transform={`translate(${width / 2} ${height / 2})`} stroke={colors.text} fill="none">
        <circle r="470" fill={colors.card} strokeWidth="6" />
        {Array.from({ length: 23 }, (_, i) => {
          const whole = i % 5 === 0;
          const rad = (turn(i / 10) * Math.PI) / 180;
          return (
            <g key={i}>
              <path d={`M0,-440V${whole ? -385 : -412}`} strokeWidth={whole ? 8 : 4} transform={`rotate(${turn(i / 10)})`} />
              {whole ? (
                <text x={330 * Math.sin(rad)} y={-330 * Math.cos(rad) + 18} fontSize="52" textAnchor="middle" fill={colors.text} stroke="none">{(i / 10).toFixed(1)}</text>
              ) : null}
            </g>
          );
        })}
        <path d="M-9,40L0,-400L9,40Z" fill={colors.text} transform={`rotate(${turn(speed)})`} />
        <circle r="30" fill={colors.background} strokeWidth="8" />
        <text y="360" fontSize="92" fontWeight="700" textAnchor="middle" fill={colors.text} stroke="none" opacity={progress(cues.label, 0.2, steady)}>{text.speed}</text>
      </g>
    </Stage>
  );
};

// One jet engine cut open, in feet, air going in at the top.
const EngineLines: React.FC<{ lit: number; theme: Theme }> = ({ lit, theme }) => (
  <>
    <path d="M-2,0L-2.1,8L-1.7,13L-1.9,20L-1.3,23H1.3L1.9,20L1.7,13L2.1,8L2,0Z" fill={theme.colors.card} strokeWidth="0.2" />
    <path d="M0,-1V20" strokeWidth="0.3" />
    {[1, 2.1, 3.2, 4.3, 5.4, 6.5, 14.5, 15.8, 17.1].map((y) => (
      <path key={y} d={`M-1.6,${y}H1.6`} strokeWidth="0.32" />
    ))}
    <path d="M-1.4,8.4H-0.5V12.6H-1.4ZM0.5,8.4H1.4V12.6H0.5Z" strokeWidth="0.16" fill={theme.colors.text} fillOpacity={0.15 + 0.85 * lit} />
    <path d="M-1.2,23.4L0,34L1.2,23.4Z" stroke="none" fill={theme.colors.text} opacity={lit * 0.75} />
  </>
);

export const Engine: React.FC<SceneProps<"Engine"> & Themed> = (props) => (
  <Stage look="radar" theme={props.theme}>
    <EngineArt {...props} />
  </Stage>
);

const EngineArt: React.FC<SceneProps<"Engine"> & Themed> = ({ cues, text, theme }) => {
  const { isPortrait, now, progress } = useMotion(theme);
  const { url } = useUrl();
  const { colors } = theme;
  const slide = progress(cues.slide, 1.4, Easing.inOut(Easing.cubic));
  const lit = progress(cues.light, 0.5) * (0.9 + 0.1 * Math.sin(now * 40));
  const start = isPortrait ? { x: 0, y: 84, size: 1.7 } : { x: 52, y: 6, size: 2.6 };
  return (
    <>
      <g transform={isPortrait ? "translate(540 60) scale(11)" : "translate(560 60) scale(10.4)"} fill="none" stroke={colors.text} strokeLinejoin="round" filter={url("glow")}>
        <path d={PLANE} strokeWidth="0.26" opacity="0.7" />
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${mix(start.x + (isPortrait ? side * 14 : side * 7), side * 2.55, slide)} ${mix(start.y, 50, slide)}) scale(${mix(start.size, 1, slide)})`}>
            <EngineLines lit={lit} theme={theme} />
          </g>
        ))}
      </g>
      <g transform={isPortrait ? "translate(90 1560)" : "translate(1010 880)"} fontSize={isPortrait ? 56 : 54}>
        <text fontWeight="700" opacity={progress(cues.slide - 1.2, 0.2, steady)}>{text.name}</text>
        <text y="84" opacity={progress(cues.light, 0.2, steady)}>{text.status}</text>
      </g>
    </>
  );
};

export const RadarSwap: React.FC<SceneProps<"RadarSwap"> & Themed> = (props) => (
  <Stage look="radar" theme={props.theme}>
    <RadarSwapArt {...props} />
  </Stage>
);

const RadarSwapArt: React.FC<SceneProps<"RadarSwap"> & Themed> = ({ cues, text, theme }) => {
  const { isPortrait, progress } = useMotion(theme);
  const { url } = useUrl();
  const { colors } = theme;
  const gone = progress(cues.fade, 1.2);
  const missile = progress(cues.missile, 0.5);
  const jet = progress(cues.jet, 0.5);
  const labels = [
    { label: text.missile, shown: missile },
    { label: text.jet, shown: jet },
  ];
  return (
    <g transform={isPortrait ? "translate(540 660)" : "translate(640 540)"}>
      <Scope theme={theme} />
      <g fill="none" stroke={colors.text} strokeLinejoin="round" filter={url("glow")}>
        <g opacity={1 - gone} transform="translate(0 -190) scale(5)">
          <path d={PLANE} strokeWidth="0.5" />
          <path d={DETAILS} strokeWidth="0.25" />
        </g>
        <g opacity={missile} transform={`translate(-170 ${mix(90, 0, missile)}) scale(4)`} strokeWidth="1.2">
          <path d="M0,-60C5,-50 6,-42 6,-30V44H-6V-30C-6,-42 -5,-50 0,-60Z" />
          <path d="M6,-8L30,22V30L6,22M-6,-8L-30,22V30L-6,22M6,34L18,46V52L6,48M-6,34L-18,46V52L-6,48" />
          <path d="M-16,-2V26M16,-2V26" strokeWidth="4" opacity="0.6" />
        </g>
        <g opacity={jet} transform={`translate(170 ${mix(90, 0, jet)}) scale(4)`} strokeWidth="1.2">
          <path d="M0,-64L4,-46L6,-20L34,14L33,24L8,16L7,38L17,48V54L0,50L-17,54V48L-7,38L-8,16L-33,24L-34,14L-6,-20L-4,-46Z" />
          <path d="M-2,-42L0,-50L2,-42V-30H-2ZM0,20V50" strokeWidth="0.8" />
        </g>
      </g>
      <g transform={isPortrait ? "translate(-460 620)" : "translate(560 -150)"}>
        <text fontSize="54" opacity={0.8 * (1 - gone)} y="60">{text.plane}</text>
        {labels.map(({ label, shown }, i) => (
          <g key={i} transform={`translate(0 ${60 + i * 200})`} opacity={shown}>
            <text fontSize="80" fontWeight="700">{label}</text>
            <text y="62" fontSize="44" opacity="0.8">{text.seller}</text>
          </g>
        ))}
      </g>
    </g>
  );
};

export const MoonPath: React.FC<SceneProps<"MoonPath"> & Themed> = (props) => (
  <Stage look="radar" theme={props.theme}>
    <MoonPathArt {...props} />
  </Stage>
);

const MoonPathArt: React.FC<SceneProps<"MoonPath"> & Themed> = ({ cues, text, theme }) => {
  const { isPortrait, height, now, progress } = useMotion(theme);
  const { url } = useUrl();
  const { colors } = theme;
  const at = isPortrait
    ? { moon: [820, 330] as Point, bend: [90, 420] as Point, start: [190, 1652] as Point, one: [560, 880], two: [560, 1330], people: [430, 1740] }
    : { moon: [1640, 230] as Point, bend: [420, 60] as Point, start: [230, 800] as Point, one: [860, 560], two: [1420, 640], people: [570, 1010] };
  const path = curve(at.start, at.bend, [at.moon[0] - 150, at.moon[1] + 20]);
  const count = progress(cues.people, 4, steady) * 25;
  const machines = [
    {
      cue: cues.first,
      place: at.one,
      name: text.firstName,
      job: text.firstJob,
      // Gemini capsule
      art: "M-28,-130H28L36,-84L104,70Q0,112 -104,70L-36,-84ZM-36,-84H36M-86,30H86M-52,-22L-22,-26L-26,18L-62,22ZM52,-22L22,-26L26,18L62,22Z",
    },
    {
      cue: cues.second,
      place: at.two,
      name: text.secondName,
      job: text.secondJob,
      // Lunar lander
      art: "M-50,-120H50L78,-70L60,-10H-60L-78,-70ZM-84,-10H84V46H-84ZM-84,20L-140,110M84,20L140,110M-160,110H-120M120,110H160M-22,46L-34,78H34L22,46M-44,-88L-16,-88L-26,-52ZM44,-88L16,-88L26,-52Z",
    },
  ];
  return (
    <>
      <g fill="none" stroke={colors.text} filter={url("glow")}>
        <circle cx={isPortrait ? 0 : 60} cy={height + 260} r="560" fill={colors.card} strokeWidth="4" />
        <g transform={`translate(${at.moon[0]} ${at.moon[1]})`}>
          <circle r="135" fill={colors.card} strokeWidth="4" />
          <circle cx="-40" cy="-30" r="30" strokeWidth="3" /><circle cx="50" cy="30" r="42" strokeWidth="3" /><circle cx="30" cy="-70" r="16" strokeWidth="3" />
        </g>
        <path d={toPath(path)} strokeWidth="4" {...drawn(progress(cues.path, 1.8))} />
      </g>
      {Array.from({ length: 25 }, (_, i) => {
        if (i >= count) return null;
        // Each dot leaves in turn and keeps travelling to its own place on the path.
        const [x, y] = pointAlong(path, Math.min(0.97 - i * 0.034, (now - cues.people - i * 0.16) * 0.22));
        return <circle key={i} cx={x} cy={y} r="11" fill={colors.text} />;
      })}
      <text x={at.people[0]} y={at.people[1]} fontSize="58" fontWeight="700" opacity={progress(cues.people, 0.2, steady)}>{text.people}</text>
      {machines.map(({ cue, place, name, job, art }) => (
        <g key={name} transform={`translate(${place[0]} ${place[1]})`}>
          <path d={art} transform="scale(1.15)" fill="none" stroke={colors.text} strokeWidth="4" strokeLinejoin="round" filter={url("glow")} {...drawn(progress(cue, 1.6))} />
          <g textAnchor="middle" opacity={progress(cue + 0.5, 0.2, steady)}>
            <text y="200" fontSize="48" fontWeight="700">{name}</text>
            <text y="256" fontSize="42" opacity="0.8">{job}</text>
          </g>
        </g>
      ))}
    </>
  );
};
