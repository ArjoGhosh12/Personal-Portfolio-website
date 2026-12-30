"use client";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { trace } from "./drawing";
import { projection } from "./projection";

// Traced at 40% of the original 2450 by 1640 photographic plate.
function Tower({ right = false }: { right?: boolean }) {
  return (
    <g transform={right ? "translate(1067 -1) scale(-1 1)" : undefined}>
      <path
        data-outline=""
        d="M282 255H344L345 169H282L287 164V147L292 139L297 147V113H295L302 109L303 101Q303 87 320 80V74L318 71L323 65L324 57L326 66L330 72L327 76V80Q346 90 344 104V111L350 114L345 121V148L352 139L358 149V167L361 178L351 181L352 195L352 255H344M286 255V270M344 255V311"
      />
      <path
        data-detail=""
        d="M298 118H344M302 107Q322 102 344 107M304 96Q324 90 342 97M298 112L344 113M303 119V147M307 119V147M334 119V147M339 119V147M311 147V131A9 10 0 0 1 329 131V147ZM288 147H346M287 151H344M285 166Q315 141 344 166M292 167Q315 148 338 167M282 171H345M287 175H341M282 201H345M284 204H344M308 216H323L321 220H310ZM310 220H321V242H310ZM315 220V242M310 228H321M310 235H321M293 175V198M336 175V198M347 172L357 178M347 201L352 205M344 255L352 261"
      />
      <circle data-detail="" cx="315" cy="188" r="5" />
    </g>
  );
}
function Elevation() {
  return (
    <>
      <path
        data-outline=""
        d="M474 150Q474 144 486 135Q491 98 522 87V77L525 73V66Q532 47 541 66V73L544 78V87Q574 98 580 135Q592 143 592 150L587 154V184H479V154Z"
      />
      <path
        data-outline=""
        d="M352 194Q389 197 414 194L420 185L426 194L431 199H449V181L448 178Q451 164 461 161L464 152L467 161Q479 165 480 179V228H584V186L588 177Q591 166 599 161L601 151L604 161Q614 165 616 180L614 198H630L641 195L650 185L659 195Q685 197 714 194M352 253Q534 257 715 253M354 257Q540 263 715 257"
      />
      <Tower />
      <Tower right />
      <path
        data-detail=""
        d="M533 57L530 51L532 46L529 41L528 32L532 37L531 29L535 35L536 39L534 42L537 51L535 55ZM525 67H541M525 73H541M528 74V83M533 74V83M538 74V83M522 87Q533 85 544 87M492 120Q533 107 574 120M486 135Q535 114 580 135M479 142Q535 124 587 142M474 150Q533 130 592 150M480 154Q533 137 586 154M480 183Q533 178 586 183M481 187H585M482 192H582M487 201H579M486 211H580M483 230H582M470 239H594M468 244H595M527 227V215H536V227M527 206H536M446 180Q464 173 480 180M588 180Q601 173 616 180M450 184H478M588 184H614M451 199H477M588 199H614M351 206L425 209L432 206H467M599 206H631L637 209L714 206M352 210L427 213M635 213L714 210M425 196V255M432 207V253M466 207V245M598 206V245M631 207V254M638 196V255M352 264H425M639 264H715M353 310H370M412 313H433M497 314H520M498 317H518M516 309V283A14 15 0 0 1 544 283V291M519 283Q530 264 541 283"
      />
      {[489, 502, 517, 532, 548, 563, 577].map((x, i) => (
        <path
          key={x}
          transform={
            "translate(" + x + " " + (147 + Math.abs(i - 3) * 1.6) + ")"
          }
          data-detail=""
          d="M-6 0V32M-4 0V32M5 0V32M-2 25V14Q0 8 3 14V25ZM-4 5H5M-4 9H5"
        />
      ))}
      {[386, 445, 616, 676].map((x) => (
        <path
          key={x}
          data-detail=""
          transform={"translate(" + x + " 222)"}
          d="M-9 0H9L6 3H-6ZM-6 4H6V24H-6ZM0 4V24M-6 11H6M-6 18H6M-8 26H8"
        />
      ))}
      {[455, 464, 473, 593, 602, 610].map((x) => (
        <path
          key={x}
          data-detail=""
          transform={"translate(" + x + " 187)"}
          d="M-2 12V2A2 3 0 0 1 2 2V12M-4 -3V13"
        />
      ))}
      {[
        356, 367, 401, 415, 429, 441, 454, 467, 481, 495, 508, 516, 545, 558,
        571, 584, 598, 612, 626, 639, 652, 689, 703, 712,
      ].map((x, i) => (
        <path
          key={x}
          data-detail=""
          transform={
            "translate(" + x + " " + (259 - Math.abs(x - 533) * 0.016) + ")"
          }
          d={
            "M-4 1H4L2 5V" +
            [
              42, 24, 20, 30, 44, 33, 22, 21, 24, 37, 49, 40, 23, 21, 22, 19,
              17, 18, 25, 28, 23, 50, 51, 38,
            ][i] +
            "H-2V5Z"
          }
        />
      ))}
      <path
        data-guide=""
        d="M90 389Q520 331 955 394M80 401Q522 350 968 405M237 320H837M532 12V360M253 255H816M250 195H818M264 56H805M324 35V323M744 35V323M245 175L533 197L828 175M276 51L286 61M781 51L791 61M276 315L286 325M781 315L791 325"
      />
    </>
  );
}
export default function BlueprintReveal() {
  const sheet = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = sheet.current!;
    projection.current = svg;
    projection.place();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(svg, { opacity: 0 }, { opacity: 1, duration: 0.12 })
        .fromTo(
          "[data-mask]",
          { attr: { x: 530, width: 1 } },
          { attr: { x: 190, width: 690 }, duration: 0.56, ease: "power2.out" },
          0,
        )
        .add(trace(svg, "[data-outline]", 0.46, 0.18), 0.02)
        .add(trace(svg, "[data-detail]", 0.35, 0.22), 0.27)
        .from("[data-guide]", { opacity: 0, duration: 0.26 }, 0.25);
    }, svg);
    return () => {
      projection.current = null;
      ctx.revert();
    };
  }, []);
  return (
    <div className="elevation">
      <div className="drawingArea">
        <svg ref={sheet} viewBox="0 0 980 656" aria-hidden="true">
          <defs>
            <pattern
              id="draft"
              width="18"
              height="18"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M18 0H0V18"
                fill="none"
                stroke="#f0d9af"
                strokeWidth=".55"
                opacity=".24"
              />
            </pattern>
            <mask id="draft-reveal">
              <rect
                data-mask=""
                x="190"
                y="0"
                width="690"
                height="420"
                fill="white"
              />
            </mask>
          </defs>
          <g mask="url(#draft-reveal)">
            <rect width="980" height="440" fill="#091626" opacity=".84" />
            <rect width="980" height="435" fill="url(#draft)" />
            <g
              fill="none"
              stroke="#faeacf"
              strokeWidth=".78"
              strokeLinejoin="round"
            >
              <Elevation />
            </g>
            <g
              fill="#f4d29a"
              fontSize="7"
              letterSpacing="1.35"
              fontFamily="monospace"
            >
              <text x="283" y="37">
                ELEVATION / 01
              </text>
              <text x="612" y="37">
                VICTORIA MEMORIAL
              </text>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
