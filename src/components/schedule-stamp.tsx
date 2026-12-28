import { formatDayAndMonth, formatHour } from "./format";

type Props = {
  dayName: string;
  /** The next date of the schedule, as YYYY-MM-DD. */
  date: string;
  hour: number;
  /** The postmark is only pressed on while the schedule is on and saved. */
  postmarked: boolean;
};

// The picture inside the stamp, and the height where the sky meets the hills.
const PICTURE = { x: 230, y: 24, width: 126, height: 160 };
const HORIZON = 132;
const FAR_HILLS = "M230 128 C 258 108, 284 112, 306 126 S 346 120, 356 112 V184 H230 Z";
const NEAR_HILLS = "M230 146 C 252 138, 282 150, 306 142 S 344 128, 356 134 V184 H230 Z";

/** A postage stamp with the sky at the chosen hour. Decoration: the page also says it in words. */
export function ScheduleStamp({ dayName, date, hour, postmarked }: Props) {
  const isDay = hour >= 6 && hour < 20;
  const isGolden = hour === 6 || hour === 7 || (hour >= 17 && hour < 20);

  return (
    <svg viewBox="0 0 380 212" aria-hidden className="w-full max-w-95 select-none">
      <defs>
        <linearGradient id="sky-day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9d0cd" />
          <stop offset="0.7" stopColor="#f3ecd2" />
        </linearGradient>
        <linearGradient id="sky-golden" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7cf7d" />
          <stop offset="0.7" stopColor="#e98d5f" />
        </linearGradient>
        <linearGradient id="sky-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14241f" />
          <stop offset="0.7" stopColor="#3c5f62" />
        </linearGradient>
        <clipPath id="stamp-picture">
          <rect {...PICTURE} />
        </clipPath>
        <mask id="stamp-edge">
          <rect x="218" y="12" width="150" height="184" fill="white" />
          {perforations(218, 12, 150, 184).map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.4" fill="black" />
          ))}
        </mask>
        <path id="postmark-top" d="M 72 108 a 52 52 0 0 1 104 0" />
        <path id="postmark-bottom" d="M 64 108 a 60 60 0 0 0 120 0" />
      </defs>

      <rect x="218" y="12" width="150" height="184" mask="url(#stamp-edge)" className="translate-x-[1.5px] translate-y-[2.5px] fill-ink opacity-20" />
      <rect x="218" y="12" width="150" height="184" mask="url(#stamp-edge)" fill="#fffefa" />

      <g clipPath="url(#stamp-picture)">
        <rect {...PICTURE} fill="url(#sky-day)" />
        <rect {...PICTURE} fill="url(#sky-golden)" className={fade(isGolden)} />
        <g className={fade(!isDay)}>
          <rect {...PICTURE} fill="url(#sky-night)" />
          {[[246, 52], [268, 38], [292, 66], [318, 42], [340, 58], [334, 88], [254, 92]].map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="1.1" fill="#fff4d6" />
          ))}
        </g>

        <g className={fade(isDay)}>
          <circle r="15" fill={isGolden ? "#fff0c4" : "#f5b942"} className={glide} style={arc((hour - 6) / 13)} />
        </g>
        <g className={fade(!isDay)}>
          <g className={glide} style={arc(((hour + 4) % 24) / 9)}>
            <circle r="12" fill="#fdf3d8" />
            <circle cx="-4" cy="-3" r="2.4" fill="#e3d6b1" />
            <circle cx="3" cy="4" r="3.2" fill="#e3d6b1" />
          </g>
        </g>

        <path d={FAR_HILLS} fill="#6fa78d" />
        <path d={NEAR_HILLS} fill="var(--color-emerald)" />
        <path d="M230 156 C 262 150, 300 172, 356 154 V184 H230 Z" fill="var(--color-emerald-deep)" />
        <path d={FAR_HILLS + NEAR_HILLS} fill="#0d1a16" className={fade(!isDay, "opacity-50")} />
        <text x="239" y="177" className="fill-sheet font-serif text-[12px] italic">
          FridayBrief
        </text>
        <text x="348" y="46" textAnchor="end" className={`font-serif text-[21px] ${isDay ? "fill-ink" : "fill-sheet"}`}>
          {hour}
        </text>
      </g>

      <g className={`origin-[124px_108px] ${postmarked ? "animate-postmark opacity-85 motion-reduce:animate-none" : "opacity-20"}`}>
        <g transform="rotate(-11 124 108)" className="fill-none stroke-ink" strokeWidth="1.8">
          <circle cx="124" cy="108" r="66" />
          <circle cx="124" cy="108" r="45" strokeWidth="1.2" />
          {[78, 93, 108, 123, 138].map((top) => (
            <path key={top} d={`M ${190 - Math.abs(108 - top) / 4} ${top} q 14 -9 28 0 t 28 0 t 28 0 t 28 0`} />
          ))}
          <g className="fill-ink stroke-none font-sans font-medium" textAnchor="middle">
            <text className="text-[10px] tracking-[0.16em]">
              <textPath href="#postmark-top" startOffset="50%">
                FRIDAYBRIEF
              </textPath>
            </text>
            <text className="text-[10px] tracking-[0.16em]">
              <textPath href="#postmark-bottom" startOffset="50%">
                DRAFTS
              </textPath>
            </text>
            <text x="124" y="92" className="text-[12px] tracking-[0.06em]">
              {dayName.slice(0, 3).toUpperCase()}
            </text>
            <text x="124" y="116" className="font-serif text-[25px] tracking-tight">
              {formatHour(hour)}
            </text>
            <text x="124" y="133" className="text-[11px]">
              {shortDate(date)}
            </text>
          </g>
        </g>
      </g>
    </svg>
  );
}

const glide = "transition-transform duration-500 ease-out motion-reduce:transition-none";

function fade(visible: boolean, shown = "opacity-100"): string {
  return `transition-opacity duration-500 motion-reduce:transition-none ${visible ? shown : "opacity-0"}`;
}

/** The place of the sun or the moon: 0 is rising on the left, 1 is setting on the right. */
function arc(progress: number) {
  const x = PICTURE.x + 16 + progress * (PICTURE.width - 32);
  const y = HORIZON - 8 - Math.sin(progress * Math.PI) * 66;
  return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` };
}

/** The centers of the small holes around the edge of a stamp. */
function perforations(x: number, y: number, width: number, height: number): [number, number][] {
  const columns = Math.round(width / 10);
  const rows = Math.round(height / 10);
  const holes: [number, number][] = [];
  for (let i = 0; i <= columns; i++) {
    const cx = Math.round(x + (i * width) / columns);
    holes.push([cx, y], [cx, y + height]);
  }
  for (let i = 1; i < rows; i++) {
    const cy = Math.round(y + (i * height) / rows);
    holes.push([x, cy], [x + width, cy]);
  }
  return holes;
}

/** For example "1 JAN". */
function shortDate(date: string): string {
  const [day, month] = formatDayAndMonth(date).split(" ");
  return `${day} ${month.slice(0, 3).toUpperCase()}`;
}
