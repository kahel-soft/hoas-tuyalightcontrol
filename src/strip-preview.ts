import { LitElement, css, html, svg } from "lit";
import { customElement, property } from "lit/decorators.js";
import { hsToCss } from "./color-utils";
import type { PaintTool, PreviewMode, SegmentColor } from "./types";

interface SnakeSegmentGeom {
  index: number; // 1-based (1..20)
  d: string;
}

/**
 * Exact 20-segment snake geometry mirroring the Smart Life app screenshots:
 * Row 1 (L->R): 1..5 straight + 6 right U-turn
 * Row 2 (R->L): 7..10 straight + 11 left U-turn
 * Row 3 (L->R): 12..15 straight + 16 right U-turn
 * Row 4 (R->L): 17..20 straight
 * Total = 5 + 1 + 4 + 1 + 4 + 1 + 4 = 20 segments.
 */
function buildSnake20Geometry(): SnakeSegmentGeom[] {
  const segs: SnakeSegmentGeom[] = [];
  const y1 = 22;
  const y2 = 66;
  const y3 = 110;
  const y4 = 154;
  const r = 22; // half row spacing (66-22)/2 = 22
  const gap = 4.5;
  const xStart = 22;
  const xCols = [22, 68, 114, 160, 206, 252]; // 5 intervals of 46px
  const xRight = xCols[5]; // 252
  const xLeft = xCols[1]; // 68

  // Row 1: 1..5 (left to right)
  for (let i = 0; i < 5; i++) {
    const x0 = i === 0 ? xCols[0] : xCols[i] + gap;
    const x1 = xCols[i + 1] - gap;
    segs.push({ index: i + 1, d: `M ${x0} ${y1} L ${x1} ${y1}` });
  }
  // Segment 6: Right U-turn y1 -> y2
  segs.push({
    index: 6,
    d: `M ${xRight} ${y1} L ${xRight + 8} ${y1} A ${r} ${r} 0 0 1 ${xRight + 8} ${y2} L ${xRight} ${y2}`,
  });

  // Row 2: 7..10 (right to left, cols 5->4, 4->3, 3->2, 2->1)
  for (let i = 0; i < 4; i++) {
    const colRight = 5 - i;
    const colLeft = colRight - 1;
    const x0 = xCols[colRight] - gap;
    const x1 = xCols[colLeft] + gap;
    segs.push({ index: 7 + i, d: `M ${x0} ${y2} L ${x1} ${y2}` });
  }
  // Segment 11: Left U-turn y2 -> y3
  segs.push({
    index: 11,
    d: `M ${xLeft} ${y2} L ${xStart + 24} ${y2} A ${r} ${r} 0 0 0 ${xStart + 24} ${y3} L ${xLeft} ${y3}`,
  });

  // Row 3: 12..15 (left to right, cols 1->2, 2->3, 3->4, 4->5)
  for (let i = 0; i < 4; i++) {
    const colLeft = 1 + i;
    const colRight = colLeft + 1;
    const x0 = xCols[colLeft] + gap;
    const x1 = xCols[colRight] - gap;
    segs.push({ index: 12 + i, d: `M ${x0} ${y3} L ${x1} ${y3}` });
  }
  // Segment 16: Right U-turn y3 -> y4
  segs.push({
    index: 16,
    d: `M ${xRight} ${y3} L ${xRight + 8} ${y3} A ${r} ${r} 0 0 1 ${xRight + 8} ${y4} L ${xRight} ${y4}`,
  });

  // Row 4: 17..20 (right to left, cols 5->4, 4->3, 3->2, 2->1)
  for (let i = 0; i < 4; i++) {
    const colRight = 5 - i;
    const colLeft = colRight - 1;
    const x0 = xCols[colRight] - gap;
    const x1 = i === 3 ? xCols[1] : xCols[colLeft] + gap;
    segs.push({ index: 17 + i, d: `M ${x0} ${y4} L ${x1} ${y4}` });
  }

  return segs;
}

const SNAKE_20 = buildSnake20Geometry();

@customElement("tuya-strip-preview")
export class TuyaStripPreview extends LitElement {
  @property({ type: Array }) segments: SegmentColor[] = [];
  @property({ type: String }) mode: Exclude<PreviewMode, "auto"> = "strip";
  @property({ type: Boolean }) isOn = false;
  @property({ type: Boolean }) gradient = false;
  @property({ type: Boolean }) interactive = false;
  @property({ type: String }) tool: PaintTool = "fill";
  @property({ type: Boolean }) animated = false;
  @property({ type: String }) auxColor = "";
  @property({ type: Boolean }) auxOn = false;

  private _painting = false;
  private _strokeTouched = new Set<number>();
  private _lastHit: number | null = null;

  static styles = css`
    :host {
      display: block;
      width: 100%;
      user-select: none;
      -webkit-user-select: none;
    }

    .preview-wrap {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px 12px 4px;
      min-height: 156px;
    }

    .preview-wrap.interactive {
      touch-action: none;
      cursor: crosshair;
    }

    svg.strip-svg {
      width: 100%;
      max-width: 340px;
      height: auto;
      overflow: visible;
    }

    .seg-hit {
      fill: none;
      stroke: transparent;
      stroke-width: 28;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .seg-glow {
      fill: none;
      stroke-width: 22;
      stroke-linecap: round;
      stroke-linejoin: round;
      filter: blur(8px);
      opacity: 0.45;
      transition: stroke 120ms ease, opacity 160ms ease;
      pointer-events: none;
    }

    .seg-glow.gradient-on {
      stroke-width: 26;
      filter: blur(11px);
      opacity: 0.65;
    }

    .seg-body {
      fill: none;
      stroke-width: 15;
      stroke-linecap: butt;
      stroke-linejoin: round;
      transition: stroke 100ms ease, opacity 140ms ease;
      pointer-events: none;
    }

    .seg-body.cap-start {
      stroke-linecap: round;
    }

    .seg-body.off-seg {
      stroke: rgba(145, 155, 175, 0.24);
    }

    .animated .seg-body {
      animation: scenePulse 2.4s ease-in-out infinite alternate;
    }

    @keyframes scenePulse {
      0% {
        filter: brightness(0.92);
      }
      100% {
        filter: brightness(1.16);
      }
    }

    .bar-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding: 18px 8px;
      min-height: 112px;
    }

    .bar-track {
      display: flex;
      width: 100%;
      max-width: 330px;
      height: 22px;
      gap: 3px;
      padding: 4px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }

    .bar-track.gradient-on {
      gap: 0;
    }

    .bar-seg {
      flex: 1;
      border-radius: 6px;
      transition: background 100ms ease, box-shadow 140ms ease;
    }

    .bar-track.gradient-on .bar-seg {
      border-radius: 0;
    }

    .bar-track.gradient-on .bar-seg:first-child {
      border-radius: 8px 0 0 8px;
    }

    .bar-track.gradient-on .bar-seg:last-child {
      border-radius: 0 8px 8px 0;
    }

    .bulb-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 138px;
      padding: 10px 0;
    }

    .bulb-orb {
      width: 84px;
      height: 84px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.22);
      transition: background 180ms ease, box-shadow 220ms ease;
    }

    .floor-lamp-svg {
      width: 110px;
      height: 150px;
      overflow: visible;
    }

    .hint-badge {
      position: absolute;
      top: 2px;
      right: 10px;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.65));
      pointer-events: none;
    }
  `;

  private _segCss(seg: SegmentColor): { stroke: string; glow: string; isOff: boolean } {
    if (!this.isOn || !seg) {
      return {
        stroke: "rgba(150, 160, 180, 0.24)",
        glow: "transparent",
        isOff: true,
      };
    }
    const [h, s, v] = seg;
    const opacity = 0.35 + (Math.max(1, Math.min(100, v)) / 100) * 0.65;
    return {
      stroke: hsToCss(h, s, 100, opacity),
      glow: hsToCss(h, s, 100, opacity * 0.85),
      isOff: false,
    };
  }

  private _hitTestSegment(clientX: number, clientY: number): number | null {
    const root = this.shadowRoot;
    if (!root) return null;
    const el = root.elementFromPoint(clientX, clientY) as HTMLElement | SVGElement | null;
    const idxAttr = el?.getAttribute?.("data-seg-index");
    if (!idxAttr) return null;
    const idx = Number(idxAttr);
    return Number.isFinite(idx) && idx >= 1 ? idx : null;
  }

  private _handlePointerDown(e: PointerEvent): void {
    if (!this.interactive || (this.tool !== "brush" && this.tool !== "eraser")) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    this._painting = true;
    this._strokeTouched.clear();
    this._lastHit = null;
    this._processHit(e.clientX, e.clientY);
  }

  private _handlePointerMove(e: PointerEvent): void {
    if (!this._painting) return;
    e.preventDefault();
    this._processHit(e.clientX, e.clientY);
  }

  private _handlePointerUp(): void {
    if (!this._painting) return;
    this._painting = false;
    if (this._strokeTouched.size > 0) {
      this.dispatchEvent(
        new CustomEvent("segment-stroke-end", {
          detail: {
            tool: this.tool,
            indices: Array.from(this._strokeTouched).sort((a, b) => a - b),
          },
          bubbles: true,
          composed: true,
        })
      );
    }
    this._strokeTouched.clear();
    this._lastHit = null;
  }

  private _processHit(clientX: number, clientY: number): void {
    const idx = this._hitTestSegment(clientX, clientY);
    if (idx === null || idx === this._lastHit) return;
    this._lastHit = idx;
    this._strokeTouched.add(idx);
    this.dispatchEvent(
      new CustomEvent("segment-paint", {
        detail: {
          tool: this.tool,
          index: idx,
          indices: Array.from(this._strokeTouched).sort((a, b) => a - b),
        },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _renderStrip() {
    const canDraw = this.interactive && (this.tool === "brush" || this.tool === "eraser");
    return html`
      <div
        class="preview-wrap ${canDraw ? "interactive" : ""} ${this.animated ? "animated" : ""}"
        @pointerdown=${this._handlePointerDown}
        @pointermove=${this._handlePointerMove}
        @pointerup=${this._handlePointerUp}
        @pointercancel=${this._handlePointerUp}
      >
        ${canDraw
          ? html`<span class="hint-badge">
              ${this.tool === "brush" ? "Tippen / Ziehen zum Malen" : "Tippen / Ziehen zum Radieren"}
            </span>`
          : ""}
        <svg class="strip-svg" viewBox="0 0 302 178" role="img" aria-label="LED Streifen Vorschau">
          ${SNAKE_20.map((geom) => {
            const segVal = this.segments[geom.index - 1] ?? null;
            const { stroke, glow, isOff } = this._segCss(segVal);
            const isEnd = geom.index === 1 || geom.index === 20;
            return svg`
              ${
                !isOff
                  ? svg`<path
                      class="seg-glow ${this.gradient ? "gradient-on" : ""}"
                      d=${geom.d}
                      stroke=${glow}
                    />`
                  : ""
              }
              <path
                class="seg-body ${isOff ? "off-seg" : ""} ${isEnd ? "cap-start" : ""}"
                d=${geom.d}
                stroke=${stroke}
              />
              <path
                class="seg-hit"
                data-seg-index=${geom.index}
                d=${geom.d}
              />
            `;
          })}
        </svg>
      </div>
    `;
  }

  private _renderBar() {
    const canDraw = this.interactive && (this.tool === "brush" || this.tool === "eraser");
    const count = Math.max(1, this.segments.length || 20);
    return html`
      <div
        class="bar-wrap ${canDraw ? "interactive" : ""}"
        @pointerdown=${this._handlePointerDown}
        @pointermove=${this._handlePointerMove}
        @pointerup=${this._handlePointerUp}
        @pointercancel=${this._handlePointerUp}
      >
        <div class="bar-track ${this.gradient ? "gradient-on" : ""}">
          ${Array.from({ length: count }, (_, i) => {
            const segVal = this.segments[i] ?? null;
            const { stroke, glow, isOff } = this._segCss(segVal);
            return html`
              <div
                class="bar-seg"
                data-seg-index=${i + 1}
                style="background:${stroke}; box-shadow:${isOff ? "none" : `0 0 12px ${glow}`};"
              ></div>
            `;
          })}
        </div>
      </div>
    `;
  }

  private _renderFloorLamp() {
    const primary = this._segCss(this.segments[0] ?? null);
    const auxStroke = this.auxOn && this.auxColor ? this.auxColor : "rgba(150, 160, 180, 0.25)";
    return html`
      <div class="bulb-wrap">
        <svg class="floor-lamp-svg" viewBox="0 0 100 140">
          ${!primary.isOff
            ? svg`<line x1="50" y1="14" x2="50" y2="108" stroke=${primary.glow} stroke-width="18" stroke-linecap="round" style="filter:blur(7px)" />`
            : ""}
          <line x1="50" y1="14" x2="50" y2="108" stroke=${primary.stroke} stroke-width="8" stroke-linecap="round" />
          <ellipse
            cx="50"
            cy="122"
            rx="28"
            ry="8"
            fill=${auxStroke}
            stroke="rgba(255,255,255,0.22)"
            stroke-width="1.5"
            style=${this.auxOn ? `filter:drop-shadow(0 0 10px ${auxStroke})` : ""}
          />
        </svg>
      </div>
    `;
  }

  private _renderBulb() {
    const primary = this._segCss(this.segments[0] ?? null);
    return html`
      <div class="bulb-wrap">
        <div
          class="bulb-orb"
          style="background:${primary.isOff
            ? "radial-gradient(circle at 35% 35%, rgba(255,255,255,0.14), rgba(120,130,150,0.18))"
            : `radial-gradient(circle at 35% 35%, #ffffff 0%, ${primary.stroke} 62%)`};
          box-shadow:${primary.isOff ? "none" : `0 0 36px ${primary.glow}`};"
        ></div>
      </div>
    `;
  }

  render() {
    if (this.mode === "none") return html``;
    if (this.mode === "bar") return this._renderBar();
    if (this.mode === "floor_lamp") return this._renderFloorLamp();
    if (this.mode === "bulb") return this._renderBulb();
    return this._renderStrip();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "tuya-strip-preview": TuyaStripPreview;
  }
}
