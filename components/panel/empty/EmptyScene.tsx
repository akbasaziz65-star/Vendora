import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Empty.module.css";
import { SceneStage } from "./SceneStage";

const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

type PartProps = {
  /** Beat of the entrance in ms. */
  at?: number;
  /** Where it comes from, as a transform. */
  from?: string;
  /** Point of the drawing it turns and grows around. */
  pivot?: string;
  /** What it does when somebody comes near, and how far it swings back. */
  to?: string;
  back?: string;
  after?: number;
  /** It is there from the start and only moves. */
  solid?: boolean;
  children: ReactNode;
};

/** One thing of the drawing. */
function Part({ at = 0, from = "scale(.5)", pivot = "100px 70px", to, back = "none", after = 0, solid, children }: PartProps) {
  return (
    <g className={cx(styles.part, solid && styles.solid)} style={vars({ "--at": at, "--from": from, "--pivot": pivot })}>
      {to ? (
        <g className={styles.gesture} style={vars({ "--to": to, "--back": back, "--after": after })}>{children}</g>
      ) : children}
    </g>
  );
}

/** A line that is drawn from its first point on. */
function Line({ d, at = 0, className = "stroke-ink" }: { d: string; at?: number; className?: string }) {
  return <path d={d} pathLength={1} className={cx(styles.line, className)} style={vars({ "--at": at })} />;
}

/** What lies nearer moves further with the mouse. */
function Layer({ depth, children }: { depth: number; children: ReactNode }) {
  return <g className={styles.layer} style={vars({ "--depth": depth })}>{children}</g>;
}

/** The calm surface behind every drawing. */
function Ground({ children }: { children?: ReactNode }) {
  return (
    <Layer depth={-3}>
      <Part from="scale(.3)">
        <circle cx="100" cy="68" r="56" className="fill-accent-soft stroke-none" />
      </Part>
      {children}
    </Layer>
  );
}

/** An open parcel, and the empty place of what would lie in it. */
const orders = (
  <>
    <Ground />
    <Layer depth={5}>
      <Part at={560} from="translateY(46px) scale(.8)" pivot="100px 46px" to="translateY(-7px) rotate(5deg)" back="translateY(2px)" after={90}>
        <rect x="82" y="22" width="36" height="36" rx="9" strokeDasharray="4 5" className="fill-card stroke-decor" />
      </Part>
    </Layer>
    <Layer depth={2}>
      <Part from="translateY(22px) scale(.86)" pivot="100px 118px">
        <Part solid at={360} from="rotate(148deg)" pivot="66px 70px" to="rotate(16deg)" back="rotate(-5deg)">
          <rect x="66" y="66" width="34" height="8" rx="3" transform="rotate(-148 66 70)" className="fill-card stroke-ink" />
        </Part>
        <Part solid at={420} from="rotate(-148deg)" pivot="134px 70px" to="rotate(-16deg)" back="rotate(5deg)" after={40}>
          <rect x="100" y="66" width="34" height="8" rx="3" transform="rotate(148 134 70)" className="fill-card stroke-ink" />
        </Part>
        <rect x="64" y="70" width="72" height="48" rx="6" className="fill-card stroke-ink" />
        <path d="M92 70h16v15l-8-5-8 5z" className="fill-accent stroke-none" />
        <path d="M74 106h15M74 99h9" className="stroke-decor" />
      </Part>
    </Layer>
    <Layer depth={8}>
      <Part at={760} from="translate(26px, 26px) scale(0)" pivot="52px 40px" to="translate(-4px, -6px)">
        <circle cx="52" cy="40" r="3.5" className="fill-accent stroke-none" />
      </Part>
      <Part at={820} from="translate(-26px, 30px) scale(0)" pivot="150px 34px" to="translate(5px, -5px)" after={60}>
        <circle cx="150" cy="34" r="2.5" className="fill-decor stroke-none" />
      </Part>
    </Layer>
  </>
);

/** Two axes and the places of the bars. All alike, because there is no figure. */
const sales = (
  <>
    <Ground />
    <Layer depth={2}>
      {[66, 86, 106, 126].map((x, index) => (
        <Part key={x} at={420 + index * 90} from="scaleY(0)" pivot="100px 110px" to="scaleY(1.16)" back="scaleY(.96)" after={index * 70}>
          <rect x={x} y="62" width="12" height="48" rx="4" strokeDasharray="4 5" className="fill-card stroke-decor" />
        </Part>
      ))}
    </Layer>
    <Layer depth={4}>
      <Line d="M54 28v82h94" at={80} />
      <Line d="M50 33l4-5 4 5" at={520} />
      <Line d="M143 106l5 4-5 4" at={680} />
      <Part at={900} from="translateX(-20px) scale(0)" pivot="72px 48px" to="translateX(56px)" back="translateX(-3px)">
        <circle cx="72" cy="48" r="4.5" className="fill-accent stroke-ink" />
      </Part>
    </Layer>
  </>
);

/** The four corners of a finder around a place without a photo. */
const listings = (
  <>
    <Ground />
    <Layer depth={2}>
      <Part at={120} from="scale(.7)" pivot="100px 68px">
        <rect x="62" y="34" width="76" height="68" rx="12" className="fill-card stroke-none" />
      </Part>
      <Line d="M68 92l18-22 13 14 10-11 22 19" at={520} className="stroke-decor" />
      <Part at={760} from="translateY(16px) scale(0)" pivot="117px 52px" to="translateY(-5px)" after={120}>
        <circle cx="117" cy="52" r="5.5" className="fill-none stroke-decor" />
      </Part>
    </Layer>
    <Layer depth={5}>
      {([
        ["M58 48V38a8 8 0 0 1 8-8h10", 32, 32],
        ["M124 30h10a8 8 0 0 1 8 8v10", -32, 32],
        ["M142 88v10a8 8 0 0 1-8 8h-10", -32, -32],
        ["M76 106H66a8 8 0 0 1-8-8V88", 32, -32],
      ] as const).map(([d, x, y], index) => (
        <Part key={d} at={220 + index * 45} from={`translate(${x}px, ${y}px) scale(.7)`} to={`translate(${x / 6}px, ${y / 6}px)`} back={`translate(${-x / 16}px, ${-y / 16}px)`}>
          <path d={d} className="stroke-ink" />
        </Part>
      ))}
    </Layer>
    <Layer depth={8}>
      <Part at={880} from="scale(0) rotate(-180deg)" pivot="142px 106px" to="rotate(90deg) scale(1.1)" back="rotate(-6deg)" after={140}>
        <circle cx="142" cy="106" r="13" className="fill-accent stroke-none" />
        <path d="M142 100v12M136 106h12" className="stroke-ink" />
      </Part>
    </Layer>
  </>
);

/** Papers that are through. The last one carries the check. */
const queue = (
  <>
    <Ground />
    <Layer depth={1}>
      <Part at={80} from="translate(-34px, 30px) rotate(-26deg)" pivot="100px 104px" to="translateX(-9px) rotate(-7deg)">
        <rect x="70" y="28" width="58" height="76" rx="9" transform="rotate(-11 100 104)" className="fill-card stroke-decor" />
      </Part>
    </Layer>
    <Layer depth={3}>
      <Part at={200} from="translate(36px, 26px) rotate(24deg)" pivot="100px 104px" to="translateX(9px) rotate(7deg)" after={40}>
        <rect x="70" y="28" width="58" height="76" rx="9" transform="rotate(8 100 104)" className="fill-card stroke-decor" />
      </Part>
    </Layer>
    <Layer depth={5}>
      <Part at={330} from="translateY(44px) scale(.9)" pivot="100px 104px" to="translateY(-4px)" after={70}>
        <rect x="71" y="28" width="58" height="76" rx="9" className="fill-card stroke-ink" />
        <Line d="M82 45h36" at={620} className="stroke-decor" />
        <Line d="M82 56h36" at={690} className="stroke-decor" />
        <Line d="M82 67h20" at={760} className="stroke-decor" />
      </Part>
    </Layer>
    <Layer depth={8}>
      <Part at={860} from="scale(0) rotate(-50deg)" pivot="129px 100px" to="scale(1.16) rotate(8deg)" back="scale(.96)" after={120}>
        <circle cx="129" cy="100" r="15" className="fill-success stroke-none" />
        <Line d="M122 100.5l5 5 9-10.5" at={1040} className="stroke-success-ink" />
      </Part>
    </Layer>
  </>
);

/** Two bubbles. The dots of the first come to rest, nobody writes. */
const questions = (
  <>
    <Ground />
    <Layer depth={3}>
      <Part at={120} from="translateX(-18px) scale(.4)" pivot="58px 90px" to="translateX(5px) rotate(3deg)" back="translateX(-1px)">
        <path d="M58 32h62a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H70L56 90V78a8 8 0 0 1-8-8V42a10 10 0 0 1 10-10z" className="fill-card stroke-ink" />
        {[73, 89, 105].map((x, index) => (
          <Part key={x} at={520 + index * 110} from="translateY(-13px) scale(.4)" pivot={`${x}px 55px`} to="translateY(-7px)" back="translateY(1px)" after={index * 90}>
            <circle cx={x} cy="55" r="3.5" className="fill-decor stroke-none" />
          </Part>
        ))}
      </Part>
    </Layer>
    <Layer depth={7}>
      <Part at={460} from="translateX(18px) scale(.4)" pivot="154px 118px" to="translateX(-5px) rotate(-4deg)" back="translateX(1px)" after={90}>
        <path d="M108 74h38a9 9 0 0 1 9 9v35l-13-11h-34a9 9 0 0 1-9-9V83a9 9 0 0 1 9-9z" className="fill-accent stroke-none" />
        <path d="M111 87h32M111 95h18" className="stroke-ink" />
      </Part>
    </Layer>
  </>
);

/** A bell that has just stopped. */
const alerts = (
  <>
    <Ground />
    <Layer depth={1}>
      <Line d="M56 50a38 38 0 0 0 0 38" at={240} className="stroke-decor" />
      <Line d="M144 50a38 38 0 0 1 0 38" at={320} className="stroke-decor" />
    </Layer>
    <Layer depth={5}>
      <Part from="translateY(-26px) scale(.8)" pivot="100px 26px">
        <g className={styles.swing} style={vars({ "--at": 160, "--push": "19deg", "--pivot": "100px 28px" })}>
          <g className={styles.again} style={vars({ "--push": "13deg", "--pivot": "100px 28px" })}>
            <g className={styles.swing} style={vars({ "--at": 260, "--push": "-24deg", "--pivot": "100px 84px" })}>
              <path d="M91 98a9 9 0 0 0 18 0" className="fill-accent stroke-ink" />
            </g>
            <path d="M100 28v8" className="stroke-ink" />
            <path d="M76 88V60a24 24 0 0 1 48 0v28l8 10H68z" className="fill-card stroke-ink" />
            <path d="M86 62a14 14 0 0 1 9-13" className="stroke-decor" />
          </g>
        </g>
      </Part>
    </Layer>
  </>
);

/** One week. Its days are there, their figures are not. */
const summary = (
  <>
    <Ground />
    <Layer depth={3}>
      <Part at={80} from="translateY(20px) scale(.9, .5)" pivot="100px 34px">
        <rect x="50" y="34" width="100" height="74" rx="11" className="fill-card stroke-ink" />
        <Line d="M50 54h100" at={360} />
      </Part>
      <Part at={420} from="translateY(-12px)" pivot="100px 34px" to="translateY(-4px)">
        <path d="M74 27v13M126 27v13" className="stroke-ink" />
      </Part>
    </Layer>
    <Layer depth={5}>
      {Array.from({ length: 7 }, (_, day) => (
        <Part key={day} at={560 + day * 60} from="translateY(-9px) scale(0)" pivot={`${64 + day * 12}px 72px`} to="translateY(-6px)" back="translateY(1px)" after={day * 45}>
          <circle cx={64 + day * 12} cy="72" r="3.6" className={day ? "fill-fill stroke-decor" : "fill-accent stroke-ink"} />
        </Part>
      ))}
      <Line d="M61 88h42" at={980} className="stroke-decor" />
      <Line d="M61 97h26" at={1060} className="stroke-decor" />
    </Layer>
  </>
);

/** The star of the assistant wakes up inside its own orbit. */
const chats = (
  <>
    <Ground />
    <Layer depth={-1}>
      <path d="M52 86a50 19-20 1 1 94-38" strokeDasharray="3 6" className="stroke-decor" />
    </Layer>
    <Layer depth={4}>
      <Part at={120} from="scale(.2)" pivot="100px 68px" to="scale(1.05)">
        <circle cx="100" cy="68" r="30" className="fill-dark stroke-none" />
      </Part>
      <Part at={360} from="scale(0) rotate(-200deg)" pivot="100px 68px" to="rotate(90deg) scale(1.18)" back="rotate(90deg)">
        <path d="m100 49 4.7 14.3L119 68l-14.3 4.7L100 87l-4.7-14.3L81 68l14.3-4.7z" className="fill-accent stroke-none" />
      </Part>
    </Layer>
    <Layer depth={9}>
      <Part at={640} from="translate(-46px, 22px) scale(0)" pivot="146px 46px" to="translate(4px, -5px) rotate(90deg)" after={60}>
        <path d="m146 38 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" className="fill-ink stroke-none" />
      </Part>
      <Part at={720} from="translate(48px, -20px) scale(0)" pivot="52px 88px" to="translate(-5px, 4px)" after={120}>
        <circle cx="52" cy="88" r="4" className="fill-accent stroke-none" />
      </Part>
    </Layer>
  </>
);

/** Two ends that come close. They do not touch: no shop is connected. */
const stores = (
  <>
    <Ground />
    <Layer depth={3}>
      <Part at={120} from="translateX(-46px)" pivot="60px 68px" to="translateX(9px)" back="translateX(-3px)">
        <path d="M22 94c10 0 8-26 22-26h8" className="stroke-decor" />
        <path d="M52 52h16a10 10 0 0 1 10 10v12a10 10 0 0 1-10 10H52z" className="fill-card stroke-ink" />
        <path d="M78 62h9M78 74h9" className="stroke-ink" />
      </Part>
    </Layer>
    <Layer depth={5}>
      <Part at={120} from="translateX(46px)" pivot="140px 68px" to="translateX(-9px)" back="translateX(3px)">
        <path d="M178 42c-10 0-8 26-22 26h-8" className="stroke-decor" />
        <path d="M148 50h-20a8 8 0 0 0-8 8v20a8 8 0 0 0 8 8h20z" className="fill-accent stroke-ink" />
        <path d="M120 62h8M120 74h8" className="stroke-ink" />
      </Part>
    </Layer>
    <Layer depth={8}>
      <Part at={760} from="translateY(14px) scale(0)" pivot="103px 44px" to="translateY(-5px) scale(1.3)" after={160}>
        <path d="M103 40v-9M94 43l-6-6M112 43l6-6" className="stroke-ink" />
      </Part>
    </Layer>
  </>
);

/** A glass that looks through rows and finds none. */
const search = (
  <>
    <Ground />
    <Layer depth={1}>
      {[42, 62, 82].map((y, index) => (
        <Part key={y} at={80 + index * 70} from="translateX(-20px)" pivot={`100px ${y}px`}>
          <rect x="50" y={y} width="100" height="13" rx="6.5" strokeDasharray="4 5" className="fill-card stroke-decor" />
        </Part>
      ))}
    </Layer>
    <Layer depth={7}>
      <Part at={300} from="translate(20px, 24px) scale(.5)" pivot="102px 66px">
        <g className={styles.search} style={vars({ "--at": 620 })}>
          <g className={styles.look}>
            <path d="M116 82l16 17" strokeWidth="6" className="stroke-ink" />
            <circle cx="102" cy="66" r="21" className="fill-accent-soft stroke-ink" strokeWidth="3" />
            <path d="M89 62a14 14 0 0 1 10-10" className="stroke-accent" strokeWidth="3" />
          </g>
        </g>
      </Part>
    </Layer>
  </>
);

/** A chain that has come apart. */
const broken = (
  <>
    <Ground />
    <Layer depth={3}>
      <Part solid at={320} from="translate(13px, -6px) rotate(-9deg)" pivot="70px 80px" to="translate(8px, -4px) rotate(-6deg)" back="translate(-2px, 1px)">
        <path d="M84 60l-3-3a14 14 0 0 0-20 0L50 68a14 14 0 0 0 0 20l3 3a14 14 0 0 0 20 0l6-6" transform="translate(4 -4)" strokeWidth="7" className="stroke-ink" />
      </Part>
    </Layer>
    <Layer depth={5}>
      <Part solid at={320} from="translate(-13px, 6px) rotate(-9deg)" pivot="130px 60px" to="translate(-8px, 4px) rotate(-6deg)" back="translate(2px, -1px)">
        <path d="M116 76l3 3a14 14 0 0 0 20 0l11-11a14 14 0 0 0 0-20l-3-3a14 14 0 0 0-20 0l-6 6" transform="translate(-4 4)" strokeWidth="7" className="stroke-accent" />
      </Part>
    </Layer>
    <Layer depth={8}>
      <Line d="M97 46l-3-12" at={620} />
      <Line d="M108 44l5-10" at={680} />
      <Line d="M92 92l-5 10" at={650} />
      <Line d="M103 92l3 12" at={710} />
    </Layer>
  </>
);

const scenes = { orders, sales, listings, queue, questions, alerts, summary, chats, stores, search, broken };
export type EmptySceneName = keyof typeof scenes;

/**
 * Drawing for a place that has nothing to show. It adds no facts: the words
 * next to it say what is missing. Movement: sceneMotion.ts and Empty.module.css.
 */
export function EmptyScene({ name, size, className }: { name: EmptySceneName; size?: "sm" | "xs"; className?: string }) {
  return (
    <SceneStage data-size={size} className={cx(styles.stage, className)}>
      <svg viewBox="0 0 200 136" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {scenes[name]}
      </svg>
    </SceneStage>
  );
}
