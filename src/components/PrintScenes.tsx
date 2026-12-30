// The 1950s print look: flat paper shapes that snap into place.
import { DETAILS, PLANE } from "../../videos/avro-arrow/arrow-drawing.ts";
import { fromPole, MAP } from "../../videos/avro-arrow/polar-map.ts";
import type { SceneProps } from "../lib/scenes-schema.ts";
import { curve, pointAlong, toPath, type Point } from "../lib/strokes.ts";
import type { Theme } from "../themes/theme.ts";
import { Headline, mix, Stage, steady, useMotion, useUrl } from "./Stage.tsx";

type Themed = { theme: Theme };

// The Arrow as a cut-out: centred on 0,0 and pointing up.
const PaperArrow: React.FC<Themed> = ({ theme }) => (
  <g transform="translate(0 -40)">
    <path d={PLANE} fill={theme.colors.shadow} opacity="0.4" transform="translate(0.9 0.7)" />
    <path d={PLANE} fill={theme.colors.card} />
    <path d={DETAILS} fill="none" stroke={theme.colors.text} strokeWidth="0.3" />
  </g>
);

const ROUTES: [Point, Point][] = [
  [[62, 66], [-79, 45]],
  [[74, 67], [-87, 45]],
  [[86, 68], [-95, 45]],
  [[98, 68], [-103, 45]],
  [[112, 67], [-112, 45]],
];

export const PolarMap: React.FC<SceneProps<"PolarMap"> & Themed> = ({ cues, text, theme }) => {
  const { width, isPortrait, progress } = useMotion(theme);
  const { colors } = theme;
  const size = isPortrait ? 17 : 11.5;
  const pole = { x: width / 2, y: isPortrait ? 800 : 390 };
  const place = (p: Point): Point => {
    const [x, y] = fromPole(p);
    return [pole.x + x * size, pole.y + y * size];
  };
  const spin = 150 * (1 - progress(cues.turn, 3.2));
  const growth = progress(cues.routes, 4, steady);
  const flight = 0.12 + 0.5 * progress(cues.bombers, 2.4);
  const names = progress(cues.names, 0.5);
  const label = isPortrait ? 54 : 46;
  return (
    <Stage look="print" theme={theme} background={colors.muted}>
      <g transform={`translate(${pole.x} ${pole.y}) rotate(${spin}) scale(${size})`} strokeLinejoin="round">
        {[15, 30, 45, 60].map((r) => (
          <circle key={r} r={r} fill="none" stroke={colors.card} strokeWidth="0.12" opacity="0.4" />
        ))}
        <path d={MAP.others} fill={colors.text} opacity="0.35" />
        <path d={MAP.usa} fill={colors.accent} />
        <path d={MAP.ussr} fill={colors.text} />
        <path d={MAP.canada} fill={colors.shadow} opacity="0.35" transform="translate(0.6 0.6)" />
        <path d={MAP.canada} fill={colors.background} stroke={colors.background} strokeWidth="0.2" />
      </g>
      {ROUTES.map(([from, to], i) => {
        const [a, b] = [place(from), place(to)];
        const tip = pointAlong([a, b], growth);
        const [x, y] = pointAlong([a, b], flight);
        const heading = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 90;
        return (
          <g key={i}>
            {growth > 0 ? (
              <g strokeDasharray="1 20" strokeLinecap="round">
                <path d={toPath([a, tip])} stroke={colors.text} strokeWidth="14" />
                <path d={toPath([a, tip])} stroke={colors.card} strokeWidth="8" />
              </g>
            ) : null}
            <path
              d="M0,-34L5,-18L6,-8L46,18V27L6,14L4,30L16,40V46L0,41L-16,46V40L-4,30L-6,14L-46,27V18L-6,-8L-5,-18Z"
              transform={`translate(${x} ${y}) rotate(${heading}) scale(${0.85 * progress(cues.bombers + i * 0.08, 0.4)})`}
              fill={colors.text}
              stroke={colors.card}
              strokeWidth="4"
            />
          </g>
        );
      })}
      <g textAnchor="middle" opacity={names} fontSize={label} letterSpacing="4">
        <Headline theme={theme} x={place([90, 62])[0]} y={place([90, 62])[1]} fill={colors.card}>{text.from}</Headline>
        <Headline theme={theme} x={place([-104, 55])[0]} y={place([-104, 55])[1]} stroke={colors.background} strokeWidth="14" paintOrder="stroke">{text.over}</Headline>
        <Headline theme={theme} x={place([-97, 39.5])[0]} y={place([-97, 39.5])[1]}>{text.to}</Headline>
      </g>
      <g transform={`translate(${mix(-500, isPortrait ? 60 : 80, progress(cues.era, 0.5))} ${isPortrait ? 110 : 80})`}>
        <rect width="290" height="120" fill={colors.accent} />
        <Headline theme={theme} x="145" y="88" fontSize="84" textAnchor="middle">{text.era}</Headline>
      </g>
    </Stage>
  );
};

const ROWS = 5;
const PER_ROW = 14;

// The factory and its workers, centred on 0,0 in a box about 1080 wide.
const FactoryArt: React.FC<
  Themed & { rise: number; sign: number; name: string; place: string; smoke: number; worker: (row: number, i: number) => { shown: number; lost: number; bob: number } }
> = ({ rise, sign, name, place, smoke, worker, theme }) => {
  const { now } = useMotion(theme);
  const { colors } = theme;
  const { url } = useUrl();
  return (
    <>
      <circle cy="-150" r={340 * rise} fill={colors.accent} />
      <g transform={`translate(0 ${mix(900, 0, rise)})`}>
        {[330, 390].map((x, n) => (
          <g key={x}>
            {[0, 1, 2, 3].map((i) => {
              const age = (now * 0.28 + i / 4 + n * 0.12) % 1;
              return <circle key={i} cx={x + age * 130} cy={-370 - age * 230} r={16 + age * 46} fill={colors.muted} opacity={smoke * (1 - age) * 0.8} />;
            })}
            <rect x={x - 18} y="-370" width="36" height="250" fill={colors.text} />
          </g>
        ))}
        <path d="M-430,130V-150L-290,-260V-150L-150,-260V-150L-10,-260V-150L130,-260V-150L270,-260V-150L430,-260V130Z" fill={colors.text} />
        <path d="M-290,-260V-150H-430ZM-150,-260V-150H-290ZM-10,-260V-150H-150ZM130,-260V-150H-10ZM270,-260V-150H130Z" fill={url("dots")} stroke={colors.muted} strokeWidth="6" />
        <rect x="-1500" y="130" width="3000" height="1500" fill={colors.muted} />
        <g textAnchor="middle" fill={colors.card} opacity={sign}>
          <Headline theme={theme} y="-24" fontSize="94" letterSpacing="3">{name}</Headline>
          <text y="56" fontSize="42" letterSpacing="6">{place}</text>
        </g>
      </g>
      {Array.from({ length: ROWS * PER_ROW }, (_, n) => {
        const row = Math.floor(n / PER_ROW);
        const i = n % PER_ROW;
        const { shown, lost, bob } = worker(row, i);
        if (shown <= 0) return null;
        return (
          <g
            key={n}
            transform={`translate(${-488 + i * 74 + (row % 2) * 14} ${200 + row * 62 + (1 - shown) * 300 + bob}) scale(${1 - 0.4 * Math.max(0, lost * 2 - 1)})`}
            opacity={1 - Math.max(0, lost * 2 - 1)}
            fill={lost > 0 ? colors.loss : row % 2 ? colors.card : colors.text}
          >
            <circle cy="-22" r="15" />
            <path d="M-24,40V14A20,20 0 0 1 -4,-4H4A20,20 0 0 1 24,14V40Z" />
          </g>
        );
      })}
    </>
  );
};

const bobbing = (now: number, n: number) => Math.sin(now * 5 + n * 1.7) * 4;

export const Factory: React.FC<SceneProps<"Factory"> & Themed> = ({ cues, text, theme }) => {
  const { now, width, height, isPortrait, progress } = useMotion(theme);
  return (
    <Stage look="print" theme={theme}>
      <g transform={`translate(${width / 2} ${height / 2 + (isPortrait ? 40 : 20)})`}>
        <FactoryArt
          theme={theme}
          rise={progress(cues.rise)}
          smoke={1}
          sign={progress(cues.sign, 0.4)}
          name={text.name}
          place={text.place}
          worker={(row, i) => ({ shown: progress(cues.workers + row * 0.4 + i * 0.02), lost: 0, bob: bobbing(now, row * 5 + i) })}
        />
      </g>
    </Stage>
  );
};

export const JobsLost: React.FC<SceneProps<"JobsLost"> & Themed> = ({ cues, text, theme }) => {
  const { now, width, height, isPortrait, progress } = useMotion(theme);
  const { colors } = theme;
  const moving = 1 - progress(cues.speaker + 0.6, 0.4);
  const each = (cues.stop - cues.vanish) / (ROWS * PER_ROW);
  const jobs = progress(cues.jobs, 0.4);
  return (
    <Stage look="print" theme={theme}>
      <g transform={`translate(${width / 2} ${height / 2 + (isPortrait ? 40 : 20)})`}>
        <FactoryArt
          theme={theme}
          rise={1}
          sign={1}
          smoke={moving}
          name={text.name}
          place={text.place}
          worker={(row, i) => {
            const n = row * PER_ROW + i;
            const last = row === 2 && i === 7; // the one left standing
            return { shown: 1, lost: last ? 0 : progress(cues.vanish + n * each - 0.5, 0.5, steady), bob: bobbing(now, row * 5 + i) * moving };
          }}
        />
        <g transform="translate(0 -300)">
          <path d="M-14,60V0H14V60Z" fill={colors.text} />
          <path d="M-20,-22H16L70,-58V58L16,22H-20Z" fill={colors.card} stroke={colors.text} strokeWidth="8" />
          {[0, 1, 2, 3].map((i) => {
            const age = now - cues.speaker - i * 0.45;
            const share = age > 0 && now < cues.vanish ? (age % 1.8) / 1.8 : 0;
            return <circle key={i} cx="50" r={60 + share * 700} fill="none" stroke={colors.text} strokeWidth="10" opacity={share > 0 ? (1 - share) * 0.5 : 0} />;
          })}
        </g>
        <g transform={`translate(0 ${isPortrait ? -620 : -440}) scale(${mix(1.4, 1, jobs)})`} opacity={jobs}>
          <rect x="-440" y="-62" width="880" height="124" fill={colors.card} />
          <Headline theme={theme} y="30" fontSize="88" textAnchor="middle" fill={colors.loss}>{text.jobs}</Headline>
        </g>
      </g>
    </Stage>
  );
};

const DateStamp: React.FC<Themed & { shown: number; x: number; y: number; children: string }> = ({ shown, x, y, children, theme }) => (
  <g transform={`translate(${x} ${y}) rotate(-3) scale(${mix(1.5, 1, shown)})`} opacity={shown}>
    <rect x="-300" y="-56" width="600" height="112" fill={theme.colors.accent} />
    <Headline theme={theme} y="25" fontSize="68" textAnchor="middle">{children}</Headline>
  </g>
);

const STARS = Array.from({ length: 60 }, (_, i): Point => [((i * 397) % 1000) / 1000, ((i * 611) % 1000) / 1000]);

export const SameDay: React.FC<SceneProps<"SameDay"> & Themed> = ({ cues, text, theme }) => {
  const { now, width, height, isPortrait, progress } = useMotion(theme);
  const { colors } = theme;
  const { x: w, y: h } = isPortrait ? { x: width, y: height / 2 } : { x: width / 2, y: height };
  const left = progress(cues.plane);
  const orbit = curve([-0.62 * w, 60], [0, -0.62 * h], [0.62 * w, 60]);
  const [sx, sy] = pointAlong(orbit, 0.62 * progress(cues.sputnik, 3.4));
  return (
    <Stage look="print" theme={theme} background={colors.text}>
      <svg x={isPortrait ? 0 : w} y={isPortrait ? h : 0} width={w} height={h}>
        <g transform={`translate(${w / 2} ${h / 2})`}>
          {STARS.map(([x, y], i) => (
            <circle key={i} cx={(x - 0.5) * w} cy={(y - 0.5) * h} r={2 + (i % 3)} fill={colors.card} opacity="0.7" />
          ))}
          <path d={toPath(orbit)} fill="none" stroke={colors.accent} strokeWidth="6" strokeDasharray="2 18" strokeLinecap="round" opacity={progress(cues.sputnik, 0.4)} />
          <g transform={`translate(${sx} ${sy}) rotate(${-24 + now * 3})`} opacity={progress(cues.sputnik, 0.2)} stroke={colors.card} strokeWidth="7" strokeLinecap="round">
            <path d="M-50,-50L-300,-110M-60,-20L-320,10M-60,20L-300,110M-40,50L-260,180" />
            <circle r="84" fill={colors.card} />
            <path d="M-30,78A84,84 0 0 0 78,-30A110,110 0 0 1 -30,78Z" fill={colors.muted} stroke="none" />
          </g>
          <DateStamp theme={theme} shown={progress(cues.sameDate, 0.3)} x={0} y={h * 0.34}>{text.date}</DateStamp>
        </g>
      </svg>
      <g transform={isPortrait ? `translate(0 ${mix(-h, 0, left)})` : `translate(${mix(-w, 0, left)} 0)`}>
        <rect width={w} height={h} fill={colors.background} />
        <svg width={w} height={h}>
          <g transform={`translate(${w / 2} ${h / 2})`}>
            <circle cy="-60" r="330" fill={colors.accent} />
            <g transform={`translate(0 -70) rotate(28) scale(${isPortrait ? 8 : 9})`}>
              <PaperArrow theme={theme} />
            </g>
            <rect x={-w / 2} y={h * 0.43} width={w} height={h * 0.1} fill={colors.text} />
            {Array.from({ length: 19 }, (_, i) => (
              <circle key={i} cx={-w / 2 + 20 + i * 58} cy={h * 0.43 + (i % 3) * 9 + bobbing(now, i)} r="30" fill={i % 4 === 1 ? colors.muted : colors.text} />
            ))}
            <DateStamp theme={theme} shown={progress(cues.date, 0.3)} x={0} y={h * 0.3}>{text.date}</DateStamp>
          </g>
        </svg>
      </g>
    </Stage>
  );
};

export const MissileArc: React.FC<SceneProps<"MissileArc"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, progress } = useMotion(theme);
  const { colors } = theme;
  const ground = height * (isPortrait ? 0.76 : 0.8);
  const target: Point = [width * 0.8, ground + 10];
  const arc = curve([-60, height * 0.62], [width * 0.45, isPortrait ? -260 : -height * 0.55], target);
  const share = 0.52 * progress(cues.launch, 1.7) + 0.4 * progress(cues.fall, 4, steady);
  const [x, y] = pointAlong(arc, share);
  const [nx, ny] = pointAlong(arc, Math.min(1, share + 0.01));
  const trail = Array.from({ length: 60 }, (_, i) => pointAlong(arc, (share * i) / 59));
  const jet = progress(cues.jet, 2.5);
  return (
    <Stage look="print" theme={theme} background={colors.text}>
      {STARS.map(([sx, sy], i) => (
        <circle key={i} cx={sx * width} cy={sy * ground} r={2 + (i % 3)} fill={colors.card} opacity="0.7" />
      ))}
      <ellipse cx={width / 2} cy={ground + 700} rx={width * 0.95} ry="720" fill={colors.background} />
      <Headline theme={theme} x={isPortrait ? width * 0.68 : target[0]} y={ground + (isPortrait ? 170 : 140)} fontSize={isPortrait ? 90 : 84} letterSpacing="4" textAnchor="middle" opacity={progress(cues.fall, 0.4)}>
        {text.target}
      </Headline>
      <path d={toPath(trail)} fill="none" stroke={colors.accent} strokeWidth="10" strokeDasharray="2 22" strokeLinecap="round" />
      <g transform={`translate(${x} ${y}) rotate(${(Math.atan2(ny - y, nx - x) * 180) / Math.PI + 90}) scale(1.5)`}>
        <path d="M0,-70C22,-40 20,-10 20,40L42,70H-42L-20,40C-20,-10 -22,-40 0,-70Z" fill={colors.card} />
        <path d="M-20,20H20V34H-20Z" fill={colors.muted} />
        <path d="M-14,74L0,118L14,74Z" fill={colors.accent} />
      </g>
      <g transform={`translate(${mix(-80, width * 0.42, jet)} ${mix(ground - 10, ground - 150, jet)}) rotate(78) scale(${isPortrait ? 2.4 : 2})`}>
        <PaperArrow theme={theme} />
      </g>
    </Stage>
  );
};

const WEEKDAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

// February 1959 started on a Sunday. The pages flip from the 1st to the 20th.
export const Calendar: React.FC<SceneProps<"Calendar"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, progress } = useMotion(theme);
  const { colors } = theme;
  const place = 1 + 19 * progress(cues.flip, cues.stop - cues.flip);
  const day = Math.min(20, Math.floor(place + 0.001));
  const turning = day < 20 ? place - day : 0;
  const page = (n: number) => (
    <>
      <rect x="-360" y="-250" width="720" height="620" fill={colors.card} />
      <Headline theme={theme} y="-140" fontSize="76" letterSpacing="6" textAnchor="middle">{WEEKDAYS[(n - 1) % 7]}</Headline>
      <Headline theme={theme} y="250" fontSize="440" textAnchor="middle">{n}</Headline>
    </>
  );
  return (
    <Stage look="print" theme={theme} background={colors.muted}>
      <g transform={`translate(${width / 2} ${height / 2}) scale(${isPortrait ? 1.25 : 1.12})`}>
        <circle r="470" fill={colors.accent} />
        <rect x="-340" y="-360" width="720" height="750" fill={colors.shadow} opacity="0.35" />
        {page(Math.min(20, day + 1))}
        <g transform={`translate(0 -250) scale(1 ${1 - turning}) translate(0 250)`}>{page(day)}</g>
        <rect x="-360" y="-380" width="720" height="130" fill={colors.text} />
        <Headline theme={theme} y="-292" fontSize="66" letterSpacing="4" textAnchor="middle" fill={colors.card}>{text.month}</Headline>
      </g>
    </Stage>
  );
};

const TEAR: Point[] = [[0, -300], [26, -240], [-18, -180], [22, -110], [-24, -40], [18, 30], [-20, 100], [24, 170], [-12, 240], [0, 300]];

export const Cancelled: React.FC<SceneProps<"Cancelled"> & Themed> = (props) => (
  <Stage look="print" theme={props.theme}>
    <CancelledArt {...props} />
  </Stage>
);

const CancelledArt: React.FC<SceneProps<"Cancelled"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, progress } = useMotion(theme);
  const { url, ref } = useUrl();
  const { colors } = theme;
  const tear = progress(cues.tear, 0.7);
  const stamp = progress(cues.tear + 0.35, 0.3);
  const stand = progress(cues.stand);
  const poster = (side: number) => (
    <g key={side} transform={`translate(${side * 90 * tear} ${50 * tear}) rotate(${side * 9 * tear})`}>
      <g clipPath={url(side < 0 ? "left" : "right")}>
        <rect x="-220" y="-300" width="440" height="600" fill={colors.muted} />
        <circle cy="-20" r="180" fill={colors.accent} />
        <g transform="translate(0 0) rotate(24) scale(6)"><PaperArrow theme={theme} /></g>
      </g>
    </g>
  );
  return (
    <g transform={isPortrait ? `translate(${width / 2} 960)` : `translate(${width / 2} ${height / 2})`}>
      <defs>
        <clipPath id={ref("left")}><path d={`${toPath(TEAR)}L-400,300V-300Z`} /></clipPath>
        <clipPath id={ref("right")}><path d={`${toPath(TEAR)}L400,300V-300Z`} /></clipPath>
      </defs>
      <circle cx={isPortrait ? 0 : -420} cy="-120" r="430" fill={colors.accent} opacity="0.55" />
      {/* Parliament's Peace Tower */}
      <g transform={isPortrait ? "translate(-250 0)" : "translate(-560 60)"} fill={colors.text}>
        <path d="M-70,480V-300H-84V-330H-60L0,-520L60,-330H84V-300H70V480Z" />
        <path d="M-420,480V130L-330,40L-240,130H-70V480ZM70,480V130H240L330,40L420,130V480Z" />
        <circle cy="-240" r="44" fill={colors.card} />
        <path d="M0,-268V-240L18,-228" fill="none" stroke={colors.text} strokeWidth="7" />
        <path d="M-34,-150H34V60H-34Z" fill={colors.muted} />
      </g>
      <g transform={isPortrait ? "translate(210 -190) scale(0.85)" : "translate(470 -120) scale(1.25)"}>{[-1, 1].map(poster)}</g>
      <rect x="-1500" y="440" width="3000" height="1500" fill={colors.muted} />
      {/* The Prime Minister gets up from the desk */}
      <g transform={`translate(${isPortrait ? 60 : 60} ${mix(420, 300, stand)})`}>
        <circle cy="-130" r="58" fill={colors.shadow} />
        <path d="M-95,260V0A60,60 0 0 1 -35,-60H35A60,60 0 0 1 95,0V260Z" fill={colors.text} stroke={colors.background} strokeWidth="6" />
        <path d="M-20,-60L0,-10L20,-60Z" fill={colors.card} />
      </g>
      <path d="M-170,400H290V440H260V700H-140V440H-170Z" fill={colors.shadow} />
      <g transform={`translate(0 ${isPortrait ? 660 : 370}) rotate(-6) scale(${mix(1.7, 1, stamp)})`} opacity={stamp}>
        <rect x="-430" y="-100" width="860" height="190" fill={colors.card} stroke={colors.loss} strokeWidth="14" />
        <Headline theme={theme} y="42" fontSize="126" textAnchor="middle" fill={colors.loss}>{text.stamp}</Headline>
      </g>
    </g>
  );
};
