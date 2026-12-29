import type { introductions } from "./data";

type Room = Exclude<keyof typeof introductions, "contact">;
// One bay, mirrored around the centre of the hall. Recessed bays share its vanishing point.
export function Hall({ room }: { room: Room }) {
  const id = (key: string) => room + "-" + key;
  const fill = (key: string) => "url(#" + id(key) + ")";
  const link = (key: string) => "#" + id(key);
  const warm = room === "experience";
  const dome = room === "skills";
  return (
    <div className="hall" aria-hidden="true">
      <div>
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
        >
          <defs>
            <linearGradient id={id("marble")}>
              {[
                "#131926",
                "#74685d",
                "#c5ad8a",
                "#4c4c54",
                "#272b38",
                "#111829",
                "#474453",
              ].map((c, i) => (
                <stop key={i} offset={i / 6} stopColor={c} />
              ))}
            </linearGradient>
            <linearGradient id={id("glass")} x2="0" y2="1">
              <stop stopColor={warm ? "#fff1c6" : "#9bb4da"} />
              <stop offset=".62" stopColor={warm ? "#e5a969" : "#bb9464"} />
              <stop offset="1" stopColor="#50465a" />
            </linearGradient>
            <linearGradient id={id("beam")} x2="1" y2=".48">
              <stop stopColor="#ffdc9b" stopOpacity=".5" />
              <stop offset="1" stopColor="#c49a71" stopOpacity="0" />
            </linearGradient>
            <pattern
              id={id("vein")}
              width="145"
              height="214"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 12 Q45 43 38 55 T116 135 L89 163 145 195 M35 212 L63 175 38 155 90 100"
                fill="none"
                stroke="#efe8d3"
                opacity=".26"
              />
            </pattern>
            <g id={id("window")}>
              <path
                d="M0 0V-286a48 48 0 0 1 96 0V0Z"
                fill={fill("glass")}
                stroke="#d9b88d"
                strokeWidth="6"
              />
              <path
                d="M0 -286H96M0 -206H96M0 -102H96M32 0V-329M64 0V-329M0 -286L68 -331M96 -286L28 -331"
                fill="none"
                stroke="#212638"
                strokeWidth="6"
              />
            </g>
            <g id={id("pillar")}>
              <path d="M-30 0L-23 -410H23L30 0Z" fill={fill("marble")} />
              <path d="M-30 0L-23 -410H23L30 0Z" fill={fill("vein")} />
              {[-423, -405, -389, -24, -11, 0].map((y, i) => (
                <rect
                  key={y}
                  x={i === 0 || i === 5 ? -49 : -36}
                  width={i === 0 || i === 5 ? 98 : 72}
                  y={y}
                  height={i === 2 ? 5 : 13}
                  fill={fill("marble")}
                  stroke="#e5bf87"
                />
              ))}
            </g>
            <g id={id("bay")}>
              <use
                href={link("window")}
                transform="translate(12 674) scale(.94 1.36)"
              />
              <use
                href={link("window")}
                transform="translate(242 641) scale(.78 1.08)"
              />
              <use
                href={link("window")}
                transform="translate(443 603) scale(.6 .8)"
              />
              <path
                d="M-30 174L639 704H225L-30 374Z"
                fill={fill("beam")}
                opacity={warm ? 1 : 0.4}
              />
              <path
                d="M100 747L700 555M52 730L709 553M0 133L722 501"
                stroke="#e4c08a"
                strokeWidth="2"
              />
              <use
                href={link("pillar")}
                transform="translate(161 724) scale(1.36 1.22)"
              />
              <use
                href={link("pillar")}
                transform="translate(367 655) scale(.95 .91)"
              />
              <use
                href={link("pillar")}
                transform="translate(529 605) scale(.63 .61)"
              />
            </g>
            <g id={id("arcade")}>
              {[559, 353, 191].map((r, i) => (
                <g key={r} fill="none" stroke="#d2ac76">
                  <path
                    d={`M${720 - r} ${[220, 278, 352][i]} Q720 ${[-310, -98, 69][i]} ${720 + r} ${[220, 278, 352][i]}`}
                    strokeWidth={32 - i * 10}
                    opacity=".28"
                  />
                  <path
                    d={`M${720 - r} ${[220, 278, 352][i]} Q720 ${[-310, -98, 69][i]} ${720 + r} ${[220, 278, 352][i]}`}
                    strokeWidth={2}
                  />
                </g>
              ))}
              <use href={link("bay")} />
              <use
                href={link("bay")}
                transform="translate(1440 0) scale(-1 1)"
              />
            </g>
          </defs>
          <g className="architecture">
            {room === "recognition" && (
              <g transform="translate(720 196)" stroke="#edc387" fill="none">
                {[30, 86, 93, 153, 165].map((r) => (
                  <circle r={r} key={r} />
                ))}
                {Array.from({ length: 24 }, (_, i) => (
                  <path
                    key={i}
                    transform={`rotate(${i * 15})`}
                    d="M0 -29Q-24 -93 0 -150Q24 -93 0 -29Z"
                  />
                ))}
              </g>
            )}
            {room === "work" && (
              <g
                fill="none"
                stroke="#f3c884"
                strokeDasharray="8 8"
                opacity=".7"
              >
                {[100, 210, 345].map((r) => (
                  <circle key={r} cx="720" cy="400" r={r} />
                ))}
                <path d="M720 0V810M20 400H1420M400 80L1040 720M400 720L1040 80" />
              </g>
            )}
            {room === "interests" && (
              <g stroke="#ffcd98" fill="none" opacity=".8">
                {[326, 1108].map((x) => (
                  <g key={x}>
                    <path d={`M${x} 0V240`} />
                    <circle r="23" cx={x} cy="264" />
                    <circle fill="#ffdd98" r="14" cx={x} cy="264" />
                  </g>
                ))}
              </g>
            )}
            {dome && (
              <g fill="none" stroke="#bca374">
                {[98, 202, 338, 491, 600].map((r) => (
                  <ellipse key={r} cx="720" cy="422" rx={r} ry="384" />
                ))}
                {[112, 186, 274, 343].map((r) => (
                  <ellipse key={r} cx="720" cy="422" rx={r * 1.56} ry={r} />
                ))}
              </g>
            )}
            <use href={link("arcade")} />
            <g opacity=".23">
              <use
                href={link("arcade")}
                transform="translate(0 1035) scale(1 -.41)"
              />
            </g>
            <g stroke="#b7b3a2" opacity=".38">
              {Array.from({ length: 15 }, (_, i) => (
                <path key={i} d={`M720 544 L${i * 184 - 568} 900`} />
              ))}
              {[611, 640, 687, 761, 872].map((y) => (
                <path key={y} d={`M0 ${y}H1440`} />
              ))}
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
