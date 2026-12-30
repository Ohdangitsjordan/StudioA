// The drafting table look: pencil, paper and the bill.
import { Easing } from "remotion";
import type { ReactNode } from "react";
import { DETAILS, PLANE } from "../../videos/avro-arrow/arrow-drawing.ts";
import type { SceneProps } from "../lib/scenes-schema.ts";
import { pointAlong, toPath, type Point } from "../lib/strokes.ts";
import type { Theme } from "../themes/theme.ts";
import { WIPES } from "./DraftingTable.tsx";
import { drawn, Headline, mix, Stage, steady, useMotion, useUrl } from "./Stage.tsx";

type Themed = { theme: Theme };

// A sheet of paper on the desk, centred on 0,0.
const Sheet: React.FC<Themed & { w: number; h: number; children?: ReactNode }> = ({ w, h, children, theme }) => (
  <>
    <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} fill={theme.colors.shadow} opacity="0.25" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={theme.colors.card} />
    {children}
  </>
);

// Text that appears from left to right, as if being written.
const Written: React.FC<React.SVGProps<SVGTextElement> & { name: string; share: number; children: string }> = ({ name, share, children, ...props }) => {
  const { url, ref } = useUrl();
  return (
    <>
      <clipPath id={ref(name)}><rect x={Number(props.x) - 10} y={Number(props.y) - 200} width={1100 * share} height="260" /></clipPath>
      <text {...props} clipPath={url(name)}>{children}</text>
    </>
  );
};

// Red number that lands like a rubber stamp.
const Stamped: React.FC<Themed & { shown: number; x: number; y: number; size: number; children: string }> = ({ shown, x, y, size, children, theme }) => (
  <g transform={`translate(${x} ${y}) scale(${mix(1.5, 1, shown)})`} opacity={shown}>
    <Headline theme={theme} fontSize={size} textAnchor="end" fill={theme.colors.loss}>{children}</Headline>
  </g>
);

export const PriceRise: React.FC<SceneProps<"PriceRise"> & Themed> = (props) => (
  <Stage look="drafting" theme={props.theme}><PriceRiseArt {...props} /></Stage>
);
const PriceRiseArt: React.FC<SceneProps<"PriceRise"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, progress } = useMotion(theme);
  const { url } = useUrl();
  const { colors } = theme;
  const shown = progress(cues.card);
  const length = mix(300, 760, progress(cues.card + 0.8, 4, Easing.inOut(Easing.sin)));
  return (
    <g transform={`translate(${width / 2} ${mix(height * 1.6, height / 2, shown)}) rotate(${mix(5, -1.2, shown)}) scale(${isPortrait ? 0.98 : 1.1})`}>
      {/* the bill gets longer while he says it "kept growing" */}
      <g transform={`translate(0 ${-380 + length / 2})`}><Sheet theme={theme} w={960} h={length} /></g>
      <g transform="translate(-420 -380)">
        <g opacity={shown}>
          <text y="110" fontSize="52" fontWeight="700">{text.title}</text>
          <path d="M0,150H840" stroke={colors.text} strokeWidth="3" />
        </g>
        <text y="225" fontSize="38" opacity={progress(cues.label, 0.4)}>{text.label}</text>
        <Written name="first" share={progress(cues.first, 0.9, steady)} x="0" y="370" fontSize="78" fontWeight="700" opacity={1 - 0.45 * progress(cues.cross, 0.4)}>{text.first}</Written>
        <path d="M-10,352L340,340L790,347" fill="none" stroke={colors.text} strokeWidth="9" strokeLinecap="round" filter={url("pencil")} {...drawn(progress(cues.cross, 0.4))} />
        <Written name="second" share={progress(cues.second, 0.8, steady)} x="0" y="570" fontSize="78" fontWeight="700">{text.second}</Written>
      </g>
    </g>
  );
};

export const OrderForm: React.FC<SceneProps<"OrderForm"> & Themed> = (props) => (
  <Stage look="drafting" theme={props.theme}><OrderFormArt {...props} /></Stage>
);
const OrderFormArt: React.FC<SceneProps<"OrderForm"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, progress } = useMotion(theme);
  const { url } = useUrl();
  const { colors } = theme;
  const shown = progress(0, 0.6);
  const search = progress(cues.search, cues.zero - cues.search, Easing.inOut(Easing.sin));
  const pen = progress(cues.search - 0.3, 0.3) - progress(cues.zero + 0.1, 0.3);
  return (
    <g transform={`translate(${width / 2} ${mix(height * 1.6, height / 2, shown)}) rotate(1.2) scale(${isPortrait ? 0.98 : 1.1})`}>
      <Sheet theme={theme} w={960} h={860} />
      <g transform="translate(-420 -430)">
        <text y="90" fontSize="48" fontWeight="700">{text.title}</text>
        <path d="M0,125H840M0,515H840" stroke={colors.text} strokeWidth="3" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} fill="none" stroke={colors.text} strokeWidth="3">
            <rect x="0" y={165 + i * 84} width="42" height="42" />
            <path d={`M75,${207 + i * 84}H840`} opacity="0.6" />
          </g>
        ))}
        <text y="640" fontSize="44">{text.zeroLabel}</text>
        <Stamped theme={theme} shown={progress(cues.zero, 0.25)} x={830} y={670} size={150}>{text.zero}</Stamped>
        <text y="790" fontSize="44" opacity={progress(cues.bill - 0.4, 0.3)}>{text.billLabel}</text>
        <Written name="bill" share={progress(cues.bill, 0.7, steady)} x="430" y="795" fontSize="100" fontWeight="700">{text.bill}</Written>
        {/* the pencil looks down the empty lines */}
        <g transform={`translate(${60 + 40 * Math.sin(search * 12)} ${190 + search * 260}) rotate(38)`} opacity={pen} filter={url("pencil")}>
          <path d="M0,0L-14,-40H14Z" fill={colors.shadow} />
          <path d="M-14,-40V-330H14V-40Z" fill={colors.eraserSleeve} />
          <path d="M-14,-330V-370H14V-330Z" fill={colors.eraser} />
        </g>
      </g>
    </g>
  );
};

export const Balance: React.FC<SceneProps<"Balance"> & Themed> = (props) => (
  <Stage look="drafting" theme={props.theme}><BalanceArt {...props} /></Stage>
);
const BalanceArt: React.FC<SceneProps<"Balance"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, now, progress } = useMotion(theme);
  const { url } = useUrl();
  const { colors } = theme;
  const drawing = progress(cues.draw, 1.8);
  const papers = (cue: number) => [0, 1, 2, 3].map((i) => progress(cue + i * 0.35, 0.4));
  const sides = [
    { x: -1, label: text.left, papers: papers(cues.left), cue: cues.left },
    { x: 1, label: text.right, papers: papers(cues.right), cue: cues.right },
  ];
  // Tips towards the fuller side, then keeps rocking and never settles.
  const tilt =
    -11 * progress(cues.left, 1.4) + 11 * progress(cues.right, 1.4) + 5 * Math.sin((now - cues.right) * 1.9) * progress(cues.right + 0.8, 1.2) + Math.sin(now * 1.6) * 1.2;
  const reach = 400;
  const rad = (tilt * Math.PI) / 180;
  return (
    <g transform={`translate(${width / 2} ${height / 2 + (isPortrait ? 0 : 20)}) scale(${isPortrait ? 0.84 : 1.1})`}>
      <g filter={url("pencil")} fill="none" stroke={colors.text} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
        <path d="M0,-300V330M-190,380H190L120,330H-120Z" {...drawn(drawing)} />
        <path d={`M${-reach * Math.cos(rad)},${-280 - reach * Math.sin(rad)}L${reach * Math.cos(rad)},${-280 + reach * Math.sin(rad)}`} {...drawn(drawing)} />
        <circle cy="-300" r="18" fill={colors.card} opacity={drawing} />
      </g>
      {sides.map(({ x, label, papers: sheets, cue }) => (
        <g key={x} transform={`translate(${x * reach * Math.cos(rad)} ${-280 + x * reach * Math.sin(rad)})`}>
          <path d="M0,0L-130,330M0,0L130,330" stroke={colors.text} strokeWidth="4" opacity={drawing} />
          {sheets.map((s, i) => (
            <g key={i} transform={`translate(${((i * 37) % 24) - 12} ${mix(-500, 312 - i * 22, s)}) rotate(${((i * 53) % 9) - 4})`} opacity={s}>
              <rect x="-92" y="-9" width="184" height="18" fill={colors.card} stroke={colors.text} strokeWidth="3" />
            </g>
          ))}
          <path d="M-160,330H160Q130,385 0,385Q-130,385 -160,330Z" fill={colors.background} stroke={colors.text} strokeWidth="6" opacity={drawing} />
          <Headline theme={theme} y="480" fontSize="76" textAnchor="middle" opacity={progress(cue - 0.2, 0.3)}>{label}</Headline>
        </g>
      ))}
    </g>
  );
};

export const Memo: React.FC<SceneProps<"Memo"> & Themed> = (props) => (
  <Stage look="drafting" theme={props.theme}><MemoArt {...props} /></Stage>
);
const MemoArt: React.FC<SceneProps<"Memo"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, progress } = useMotion(theme);
  const { url } = useUrl();
  const { colors } = theme;
  const shown = progress(cues.slide, 1);
  const lean = progress(cues.slide, 12, Easing.inOut(Easing.sin));
  return (
    <g transform={`translate(${width / 2} ${mix(height * 1.7, height / 2, shown)}) rotate(${mix(-6, -1.5, shown)}) scale(${(isPortrait ? 0.93 : 1.02) + 0.04 * lean})`}>
      <rect x="-486" y="-486" width="972" height="972" fill={colors.shadow} opacity="0.7" />
      <Sheet theme={theme} w={950} h={950} />
      <g transform="translate(-400 -475)">
        <text y="110" fontSize="42">{text.date}</text>
        <text y="185" fontSize="42" fontWeight="700" opacity={progress(cues.to, 0.3)}>{text.to}</text>
        <path d="M0,225H800" stroke={colors.text} strokeWidth="3" />
        {/* the rest of the memo is only hinted at: we don't invent its words */}
        <g stroke={colors.muted} strokeWidth="13" opacity="0.55">
          {[290, 335, 380, 425, 640, 685, 730, 775].map((y, i) => <path key={y} d={`M0,${y}H${i % 4 === 3 ? 430 : 740 + ((i * 29) % 60)}`} />)}
        </g>
        <text x="0" y="555" fontSize="66" fontWeight="700">{text.phrase}</text>
        <path d="M-6,582L330,574L725,584M20,598L720,594" fill="none" stroke={colors.text} strokeWidth="8" strokeLinecap="round" filter={url("pencil")} {...drawn(progress(cues.underline, 0.8))} />
        <text x="800" y="905" fontSize="28" textAnchor="end" opacity="0.8">{text.note}</text>
      </g>
    </g>
  );
};

export const Signatures: React.FC<SceneProps<"Signatures"> & Themed> = (props) => (
  <Stage look="drafting" theme={props.theme}><SignaturesArt {...props} /></Stage>
);
const SignaturesArt: React.FC<SceneProps<"Signatures"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, progress } = useMotion(theme);
  const { url } = useUrl();
  const { colors } = theme;
  const trail: Point[] = [[-430, -330], [-300, -250], [-360, -180], [-60, -160], [-120, -95], [-20, -80]];
  const smudge = progress(cues.deny, 0.9);
  return (
    <g transform={`translate(${width / 2} ${height / 2}) scale(${isPortrait ? 0.98 : 1.1})`}>
      <Sheet theme={theme} w={980} h={900} />
      <g filter={url("pencil")} fill="none" stroke={colors.text} strokeLinecap="round">
        <path d={toPath(trail)} strokeWidth="7" strokeLinejoin="round" {...drawn(progress(cues.trace, 1))} />
        <circle cx="-430" cy="-330" r="14" fill={colors.text} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M0,${-60 + i * 130}H420`} strokeWidth="4" />)}
      </g>
      <Written name="sign" share={progress(cues.trace + 0.8, 0.6, steady)} x="20" y="-78" fontSize="78" fontWeight="700">{text.name}</Written>
      {[1, 2, 3].map((i) => (
        <g key={i} transform={`translate(210 ${-78 + i * 130})`}>
          {/* a scribbled name, rubbed away */}
          <path d="M-160,0C-150,-60 -120,-60 -125,-5S-80,-50 -70,-10S-30,-55 -20,-8S30,-50 45,-10S100,-45 150,-14" fill="none" stroke={colors.text} strokeWidth="6" opacity={0.75 * (1 - smudge)} />
          <path d="M-170,-20H170" stroke={colors.shadow} strokeWidth="52" strokeLinecap="round" opacity={0.14 * smudge} />
          <Headline theme={theme} y="6" fontSize="84" textAnchor="middle" opacity={progress(cues.deny + 0.5 + i * 0.25, 0.3)}>?</Headline>
        </g>
      ))}
    </g>
  );
};

export const CutUp: React.FC<SceneProps<"CutUp"> & Themed> = (props) => (
  <Stage look="drafting" theme={props.theme}><CutUpArt {...props} /></Stage>
);
const LEFT_WIPES = WIPES.map((points) => points.map(([x, y]): Point => [-x, y]));
const CutUpArt: React.FC<SceneProps<"CutUp"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, progress } = useMotion(theme);
  const { url, ref } = useUrl();
  const { colors } = theme;
  const each = (cues.cut - cues.erase) / 2;
  // Rubs out the rear and the wing; the front half is left for the cutters.
  const wipes = LEFT_WIPES.slice(0, 2).map((points, i) => ({ points, share: progress(cues.erase + i * each, each * 0.8, Easing.inOut(Easing.sin)) }));
  const current = wipes[1].share > 0 ? wipes[1] : wipes[0];
  const [ex, ey] = pointAlong(current.points, current.share);
  const eraser = progress(cues.erase - 0.4, 0.3) - progress(cues.cut - 0.5, 0.3);
  const cut = progress(cues.cut, 1.2);
  const card = progress(cues.price, 0.6);
  const plane = isPortrait ? "translate(540 180) scale(12.5)" : `translate(${width * 0.36} 110) scale(11)`;
  const slices = [-2, 14, 28, 44, 60, 80];
  return (
    <>
      <defs>
        <mask id={ref("kept")} maskUnits="userSpaceOnUse" x="-40" y="-20" width="80" height="120">
          <rect x="-40" y="-20" width="80" height="120" fill="white" />
          <g fill="none" stroke="#444444" strokeWidth="8" strokeLinejoin="round">
            {WIPES.map((points, i) => <path key={i} d={toPath(points)} />)}
            {wipes.map((w, i) => <path key={i} d={toPath(w.points)} {...drawn(w.share)} />)}
          </g>
        </mask>
        {slices.slice(1).map((y, i) => (
          <clipPath key={y} id={ref(`slice${i}`)}><path d={`M-40,${slices[i] + 1.5}L40,${slices[i] - 1.5}V${y - 1.5}L-40,${y + 1.5}Z`} /></clipPath>
        ))}
      </defs>
      <g transform={plane}>
        {slices.slice(1).map((_, i) => (
          <g key={i} transform={`translate(${(i % 2 ? 1 : -1) * 3.2 * cut} ${(i - 2) * 1.6 * cut}) rotate(${(i % 2 ? 2.5 : -2) * cut})`}>
            <g clipPath={url(`slice${i}`)}>
              <g mask={url("kept")} fill="none" stroke={colors.text} strokeLinejoin="round">
                <path d={PLANE} strokeWidth="0.38" />
                <path d={DETAILS} strokeWidth="0.2" />
              </g>
            </g>
          </g>
        ))}
        <g stroke={colors.loss} strokeWidth="0.35" strokeDasharray="1.4 1">
          {slices.slice(1, -1).map((y, i) => {
            const share = progress(cues.cut - 0.9 + i * 0.15, 0.4);
            return share > 0 ? <path key={y} d={`M-30,${y + 1.1}L${mix(-30, 30, share)},${y + mix(1.1, -1.1, share)}`} opacity={1 - cut} /> : null;
          })}
        </g>
        <g opacity={eraser} transform={`translate(${ex} ${ey}) rotate(-28)`}>
          <rect x="-1.4" y="-2.4" width="15" height="7.2" rx="1" fill={colors.shadow} opacity="0.35" />
          <rect x="-2" y="-3.4" width="15" height="7.2" rx="1" fill={colors.eraser} />
          <rect x="4" y="-3.4" width="9" height="7.2" rx="0.7" fill={colors.eraserSleeve} />
        </g>
      </g>
      <g transform={`translate(${isPortrait ? 540 : width * 0.74} ${mix(-400, height * (isPortrait ? 0.79 : 0.52), card)}) rotate(${mix(-8, 2, card)}) scale(${isPortrait ? 1.3 : 1.15})`}>
        <Sheet theme={theme} w={560} h={330}>
          <text x="-240" y="-95" fontSize="32">{text.label}</text>
          <Headline theme={theme} x="240" y="110" fontSize="190" textAnchor="end" fill={colors.loss}>{text.price}</Headline>
        </Sheet>
      </g>
    </>
  );
};

export const HiddenDrawing: React.FC<SceneProps<"HiddenDrawing"> & Themed> = (props) => (
  <Stage look="drafting" theme={props.theme}><HiddenDrawingArt {...props} /></Stage>
);
const HiddenDrawingArt: React.FC<SceneProps<"HiddenDrawing"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, progress } = useMotion(theme);
  const { url, ref } = useUrl();
  const { colors } = theme;
  const roll = progress(cues.roll, 1.6, Easing.inOut(Easing.cubic));
  const drop = progress(cues.drop, 0.9, Easing.in(Easing.quad));
  const shut = progress(cues.shut, 0.5);
  const light = progress(cues.light, 1.2);
  const sheet = mix(760, 0, roll);
  return (
    <>
      <g transform={`translate(${width / 2} ${height / 2 + (isPortrait ? -60 : -90)})`}>
        <defs><clipPath id={ref("sheet")}><rect x="-380" y="-420" width={sheet} height="560" /></clipPath>
          <clipPath id={ref("above")}><rect x="-900" y="-900" width="1800" height="1190" /></clipPath></defs>
        {/* open drawer: dark inside, then the front slides up over it */}
        <rect x="-460" y="230" width="920" height="80" fill={colors.shadow} />
        <g clipPath={url("above")}>
          <g transform={`translate(0 ${520 * drop})`}>
            <g clipPath={url("sheet")}>
              <rect x="-380" y="-420" width="760" height="560" fill={colors.eraserSleeve} />
              <g transform="translate(0 -400) rotate(0) scale(6.7)" fill="none" stroke={colors.card} strokeWidth="0.36"><path d={PLANE} /><path d={DETAILS} strokeWidth="0.2" /></g>
            </g>
            {/* the roll sits on the sheet's edge, then turns to lie flat */}
            <g transform={`translate(${mix(-380 + sheet, 0, progress(cues.roll + 1.6, 0.5))} -140) rotate(${90 * progress(cues.roll + 1.6, 0.5)})`} opacity={progress(cues.roll, 0.2)}>
              <rect x="-34" y="-280" width="68" height="560" rx="10" fill={colors.eraserSleeve} stroke={colors.card} strokeWidth="4" />
              <path d="M-12,-276V276M10,-276V276" stroke={colors.card} strokeWidth="2" opacity="0.5" />
              <rect x="-36" y="-22" width="72" height="44" fill={colors.card} />
            </g>
          </g>
        </g>
        <g transform={`translate(0 ${mix(70, 0, shut)})`} stroke={colors.text} strokeWidth="6">
          <rect x="-480" y="230" width="960" height="190" fill={colors.background} />
          <rect x="-90" y="300" width="180" height="44" rx="22" fill={colors.card} />
        </g>
      </g>
      <rect width={width} height={height} fill={colors.text} opacity={0.55 * shut * (1 - light)} />
      <rect width={width} height={height} fill={colors.card} opacity={0.4 * light} />
      <Headline theme={theme} x={width / 2} y={height * (isPortrait ? 0.2 : 0.95)} fontSize={isPortrait ? 62 : 58} textAnchor="middle" opacity={progress(cues.name, 0.4)}>{text.name}</Headline>
    </>
  );
};

export const FinalBill: React.FC<SceneProps<"FinalBill"> & Themed> = (props) => (
  <Stage look="drafting" theme={props.theme}><FinalBillArt {...props} /></Stage>
);
const FinalBillArt: React.FC<SceneProps<"FinalBill"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, progress } = useMotion(theme);
  const { colors } = theme;
  const shown = progress(cues.card, 0.6);
  return (
    <g transform={`translate(${width / 2} ${mix(height * 1.7, height / 2, shown)}) rotate(1.2) scale(${isPortrait ? 1.02 : 1.1})`}>
      <Sheet theme={theme} w={900} h={860} />
      <g transform="translate(-390 -430)">
        <text y="90" fontSize="50" fontWeight="700">{text.title}</text>
        <path d="M0,130H780M0,360H780M0,620H780" stroke={colors.text} strokeWidth="3" />
        <text y="195" fontSize="36">{text.spentLabel}</text>
        <text x="780" y="315" fontSize="86" fontWeight="700" textAnchor="end">{text.spent}</text>
        <text y="425" fontSize="36">{text.soldLabel}</text>
        <Headline theme={theme} x="780" y="585" fontSize="150" textAnchor="end" fill={colors.loss}>{text.sold}</Headline>
        <text y="765" fontSize="50">{text.paidLabel}</text>
        <Written name="paid" share={progress(cues.paid, 0.9, steady)} x="330" y="775" fontSize="112" fontWeight="700">{text.paid}</Written>
      </g>
    </g>
  );
};

export const Saucer: React.FC<SceneProps<"Saucer"> & Themed> = (props) => (
  <Stage look="drafting" theme={props.theme}><SaucerArt {...props} /></Stage>
);
const SaucerArt: React.FC<SceneProps<"Saucer"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, now, progress } = useMotion(theme);
  const { url } = useUrl();
  const { colors } = theme;
  const outline = 0.22 * progress(cues.curve, 2) + 0.78 * progress(cues.close, 1.2);
  const dome = progress(cues.close + 1, 0.6);
  const hover = progress(cues.hover, 1.2);
  const card = progress(cues.card, 0.8);
  const flat = mix(1, 0.3, hover); // the circle tips over until we see it from the side
  const r = 290;
  const wobble = hover * Math.sin(now * 3.1);
  const x = mix(width / 2, isPortrait ? width / 2 : width * 0.34, card);
  const y = isPortrait ? 760 : height / 2;
  return (
    <>
      <ellipse cx={x} cy={y + 330} rx={r * 0.85 - wobble * 12} ry="34" fill={colors.shadow} opacity={0.35 * hover} />
      <g transform={`translate(${x + wobble * 14} ${y + hover * (Math.sin(now * 2.3) * 16 - 20)}) rotate(${wobble * 3})`} filter={url("pencil")} fill="none" stroke={colors.text} strokeLinejoin="round" strokeLinecap="round">
        <path d={`M${-r},0V${46 * hover}A${r},${r * flat} 0 0 0 ${r},${46 * hover}V0`} strokeWidth="6" opacity={hover} fill={colors.background} />
        <path d={`M${-r},0A${r},${r * flat} 0 0 1 ${r},0A${r},${r * flat} 0 0 1 ${-r},0`} strokeWidth="7" fill={colors.card} fillOpacity={hover} {...drawn(outline)} />
        <ellipse rx="105" ry={105 * flat} strokeWidth="5" opacity={dome} />
        <path d={`M-105,0C-95,${-120 * hover} 95,${-120 * hover} 105,0`} strokeWidth="6" fill={colors.card} opacity={dome * hover} />
        <g strokeWidth="3" opacity={dome * 0.7}>
          {[30, 75, 105, 150, 210, 255, 285, 330].map((a) => {
            const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
            return <path key={a} d={`M${c * 150},${s * 150 * flat}L${c * 270},${s * 270 * flat}`} />;
          })}
        </g>
      </g>
      <Written name="date" share={progress(cues.date, 0.8, steady)} x={isPortrait ? 90 : 120} y={isPortrait ? 260 : 170} fontSize="70" fontWeight="700">{text.date}</Written>
      <g transform={`translate(${mix(width * 1.5, isPortrait ? width / 2 : width * 0.76, card)} ${isPortrait ? 1420 : height / 2}) rotate(${mix(6, 1.5, card)}) scale(${isPortrait ? 1.3 : 1.1})`}>
        <Sheet theme={theme} w={600} h={330}>
          <path d="M-240,-60H240M-240,110H240" stroke={colors.text} strokeWidth="3" />
          <Written name="payer" share={progress(cues.paid, 0.9, steady)} x="-240" y="75" fontSize="62" fontWeight="700">{text.paid}</Written>
        </Sheet>
      </g>
    </>
  );
};

export const SourceCard: React.FC<SceneProps<"SourceCard"> & Themed> = ({ cues, text, theme }) => {
  const { width, height, isPortrait, progress } = useMotion(theme);
  const { colors } = theme;
  return (
    <Stage look="drafting" theme={theme}>
      <g transform={`translate(${width / 2} ${height / 2}) scale(${isPortrait ? 0.98 : 1.1})`} opacity={progress(cues.card, 0.4)}>
        <Sheet theme={theme} w={960} h={720} />
        <g transform="translate(-410 -360)">
          <Headline theme={theme} y="110" fontSize="72">{text.title}</Headline>
          <path d="M0,150H820M0,570H820" stroke={colors.text} strokeWidth="3" />
          {[text.one, text.two, text.three, text.four].map((line, i) => <text key={line} y={235 + i * 86} fontSize="42">{line}</text>)}
          <text y="640" fontSize="36" opacity="0.85">{text.more}</text>
        </g>
      </g>
    </Stage>
  );
};
