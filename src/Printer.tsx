import {
  ArrowDownToLine,
  RotateCcw,
  CornerDownLeft,
  ChevronDown,
  FileText,
} from "lucide-react";
import { useRef, useState, memo, type ReactNode } from "react";
import {
  TEMPLATES,
  getTemplateIndex,
  type Draft,
  type TemplateSpec,
} from "./card";

const Terrain = memo(function Terrain() {
  return (
    <svg
      className="terrain"
      viewBox="0 0 310 60"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {Array.from({ length: 20 }, (_, j) => {
        const t = j / 19;
        let d = "";
        for (let x = 0; x <= 310; x += 2) {
          const peak = (m: number, s: number) =>
            Math.exp(-(((x - m) / s) ** 2));
          const y =
            38 +
            20 * t -
            (19 * peak(58 + 25 * t, 29) +
              40 * peak(174 + 40 * t, 37) +
              21 * peak(248 - 38 * t, 21)) *
              (1 - t * 0.67) +
            4 * Math.sin(x * 0.068 + t * 5) +
            2 * Math.sin(x * 0.14 + t * 4);
          d += (x ? "L" : "M") + x + "," + y.toFixed(1);
        }
        return (
          <path
            key={j}
            d={d}
            stroke="currentColor"
            strokeWidth=".75"
            fill="none"
          />
        );
      })}
    </svg>
  );
});

type Props = {
  draft: Draft;
  template: TemplateSpec;
  time: number;
  error: string;
  boot: number;
  feeding: boolean;
  turn: () => void;
  start: () => void;
  reset: () => void;
  feed: () => void;
  detach: () => void;
  children: ReactNode;
};

export function Printer({
  draft: d,
  template: tpl,
  time: t,
  error,
  boot,
  feeding,
  turn,
  start,
  reset,
  feed,
  detach,
  children,
}: Props) {
  const [pull, setPull] = useState(0);
  const origin = useRef(0);
  const idx = getTemplateIndex(tpl.id);
  const dialAngle = -120 + (240 / Math.max(1, TEMPLATES.length - 1)) * idx;
  const done = t >= 6000;
  const busy = t > 0 && !done;
  const printing = t >= 3000 && busy;
  const ready = !!(d.title.trim() && d.abstract.trim());
  const loaded = !!(d.title.trim() || d.abstract.trim());
  const percent = Math.min(100, Math.floor(t / 58));

  const status = error
    ? "CHECK"
    : done
      ? "COMPLETE"
      : busy
        ? "PROCESS"
        : feeding
          ? "FEED"
          : ready
            ? "READY"
            : "STANDBY";

  const [s0, s1, s2, s3] = tpl.stages;
  const title =
    error ||
    (done
      ? tpl.lang === "zh"
        ? "✓ 已正式录用"
        : "✓ ACCEPTED"
      : busy
        ? t < 450
          ? "INITIALIZING..."
          : t < 1300
            ? s0.label
            : t < 2050
              ? s1.label
              : t < 2700
                ? s2.label
                : t < 3000
                  ? s3.label
                  : "PRINTING ACCEPTANCE"
        : feeding
          ? "PAPER FEED"
          : ready
            ? "READY TO PRINT"
            : loaded
              ? "MANUSCRIPT DETECTED"
              : boot === 0
                ? "INITIALIZING..."
                : boot === 1
                  ? "HELLO, RESEARCHER."
                  : "READY FOR YOUR NEXT IDEA");

  const detail = done
    ? tpl.lang === "zh"
      ? `${tpl.shortName} · 下拉取下录用通知`
      : `${tpl.name.toUpperCase()} · READY`
    : t < 450
      ? `AP-01 / ${tpl.code} CHECK`
      : t < 1300
        ? s0.detail
        : t < 2050
          ? s1.detail
          : t < 2700
            ? s2.detail
            : t < 3000
              ? s3.detail
              : `${tpl.code} · THERMAL OUTPUT`;

  const advance = Math.max(0, Math.min(1, (t - 3000) / 2800));
  const progress = advance + Math.sin(advance * 14 * Math.PI) * 0.019;

  return (
    <div className="instrument">
      <div
        className={
          "machine " + (printing ? "running " : "") + (done ? "done" : "")
        }
      >
        <div className="feet" />
        <div className="base" />
        <div className="shell" />
        <div className="face">
          <div className="lid">
            <div>
              <strong>
                ACCEPT
                <i />
              </strong>
              <span>ACADEMIC PRINTER</span>
            </div>
            <div className="vents">
              {Array.from({ length: 20 }, (_, i) => (
                <b key={i} />
              ))}
            </div>
            <em>AP-01</em>
          </div>
          <div className="screen">
            <div className="glass">
              <div className="lcdtop">
                <span>
                  <FileText /> {tpl.code} · {tpl.system.toUpperCase().slice(0, 14)}
                </span>
                <span>● {status}</span>
              </div>
              <div
                className={"message " + (title.length > 20 ? "wide" : "")}
                aria-live="polite"
              >
                {title}
              </div>
              {busy || done ? (
                <div className="review">
                  {detail}
                  <div>
                    <b style={{ width: percent + "%" }} />
                  </div>
                </div>
              ) : (
                <Terrain />
              )}
              <div className="lcdfooter">
                <span>
                  {busy || done
                    ? `${percent}%`
                    : `${String(idx + 1).padStart(2, "0")}/${TEMPLATES.length}`}
                </span>
                <span>
                  {tpl.shortName.toUpperCase()} · {tpl.defaultPrintSize}
                </span>
                <span className="battery">▰▰▰</span>
              </div>
            </div>
          </div>
          <div className="indicators">
            {["POWER", "PROCESS", "READY"].map((s, i) => (
              <div key={s}>
                <b
                  className={
                    i === 0
                      ? "light"
                      : i === 1
                        ? busy || feeding
                          ? "amber blink"
                          : error
                            ? "amber"
                            : ""
                        : done
                          ? "light success"
                          : ready && !busy
                            ? "light"
                            : ""
                  }
                />
                {s}
              </div>
            ))}
          </div>
          <button
            className="dial"
            aria-label={"Switch template: " + tpl.name}
            disabled={!!t}
            onClick={turn}
            title={`点击旋钮切换模板（${idx + 1}/${TEMPLATES.length}：${tpl.name}）`}
          >
            <div className="scale">
              {Array.from({ length: 31 }, (_, i) => (
                <i key={i} style={{ transform: `rotate(${i * 8 - 120}deg)` }} />
              ))}
            </div>
            <div className="knob">
              <div style={{ transform: `rotate(${dialAngle}deg)` }} />
            </div>
            <span>TEMPLATE</span>
          </button>
          <div className="keys">
            <button disabled={!!t || feeding} onClick={feed}>
              <span>
                <ArrowDownToLine />
                FEED
              </span>
            </button>
            <button onClick={reset}>
              <span>
                <RotateCcw />
                RESET
              </span>
            </button>
            <div className="serial">
              <b />
              SN / AP01-{tpl.code}
            </div>
            <button
              className="primary"
              onClick={start}
              disabled={!!t || feeding}
            >
              <span>
                PRINT ACCEPT <CornerDownLeft />
              </span>
            </button>
          </div>
          {[0, 1, 2, 3].map((i) => (
            <i className={"screw s" + i} key={i} />
          ))}
        </div>
        <div className="front">
          <div className="grooves" />
          <div className="grooves" />
          <div className="guide">
            <b />▼<b />
          </div>
          <div className="slot">
            <div
              className={"roller " + (feeding || printing ? "moving" : "")}
            />
          </div>
        </div>
        <div className="exit" id="output">
          {t < 3000 ? (
            <div
              className={
                "slip " + (feeding ? "feed" : t >= 2700 ? "retract" : "")
              }
            >
              <div />
              <ChevronDown />
            </div>
          ) : (
            <div
              style={{ height: `${progress * 106 + 5}cqw` }}
              className="reveal"
            >
              <div
                className="sheet"
                role="button"
                aria-label="Detach card"
                tabIndex={done ? 0 : -1}
                style={{
                  transform: `translateY(calc(${pull * 0.54}px - ${(1 - progress) * 9}cqw)) rotate(${pull * 0.016}deg)`,
                  touchAction: done ? "none" : "auto",
                }}
                onKeyDown={(ev) => {
                  if (done && ["Enter", " "].includes(ev.key)) {
                    ev.preventDefault();
                    detach();
                  }
                }}
                onPointerDown={(ev) => {
                  if (!done) return;
                  origin.current = ev.clientY;
                  ev.currentTarget.setPointerCapture(ev.pointerId);
                }}
                onPointerMove={(ev) => {
                  if (ev.currentTarget.hasPointerCapture(ev.pointerId))
                    setPull(
                      Math.min(120, Math.max(0, ev.clientY - origin.current)),
                    );
                }}
                onPointerUp={(ev) => {
                  if (
                    done &&
                    ev.currentTarget.hasPointerCapture(ev.pointerId) &&
                    ev.clientY - origin.current > 42
                  )
                    detach();
                  setPull(0);
                }}
                onPointerCancel={() => setPull(0)}
              >
                {children}
              </div>
            </div>
          )}
          {done && (
            <button className="detach" onClick={detach}>
              ↓ PULL TO DETACH　/　取下并打印 A4
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
