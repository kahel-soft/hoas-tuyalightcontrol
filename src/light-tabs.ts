import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import {
  COLOR_CARD_GRID,
  COMBINATION_PALETTES,
  hsToCss,
  kelvinToCss,
  paletteConicGradient,
} from "./color-utils";
import type { CombinationPalette, LightSubTab } from "./types";

@customElement("tuya-light-tabs")
export class TuyaLightTabs extends LitElement {
  @property({ type: String }) activeTab: LightSubTab = "colour";
  @property({ type: Boolean }) supportsColor = true;
  @property({ type: Boolean }) supportsColorTemp = false;
  @property({ type: Boolean }) supportsCombinations = false;
  @property({ type: Array }) hsColor: [number, number] = [225, 85];
  @property({ type: Number }) brightnessPct = 100;
  @property({ type: Number }) kelvin = 3500;
  @property({ type: Number }) minKelvin = 2700;
  @property({ type: Number }) maxKelvin = 6500;
  @property({ type: Array }) favorites: Array<[number, number]> = [];
  @property({ type: String }) activeCombinationId: string | null = null;

  @state() private _dragHs: [number, number] | null = null;
  @state() private _dragBright: number | null = null;
  @state() private _dragKelvin: number | null = null;
  @state() private _editFavorites = false;

  private _lastThrottleTs = 0;

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .tabs-bar {
      display: flex;
      align-items: center;
      justify-content: space-around;
      gap: 4px;
      padding: 6px 4px 12px;
    }

    .tab-btn {
      position: relative;
      background: transparent;
      border: none;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.62));
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      padding: 8px 10px;
      cursor: pointer;
      white-space: nowrap;
      border-radius: 10px;
      transition: color 140ms ease;
    }

    .tab-btn.active {
      color: var(--primary-color, #2b8cff);
      font-weight: 600;
    }

    .tab-btn.active::after {
      content: "";
      position: absolute;
      left: 50%;
      bottom: 2px;
      transform: translateX(-50%);
      width: 18px;
      height: 3px;
      border-radius: 99px;
      background: var(--primary-color, #2b8cff);
    }

    .picker-card {
      border-radius: 18px;
      overflow: hidden;
      background: color-mix(in srgb, var(--primary-text-color, #ffffff) 6%, transparent);
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #ffffff) 13%, transparent);
    }

    /* 2D HS Colour Field */
    .hs-field {
      position: relative;
      width: 100%;
      height: 178px;
      touch-action: none;
      cursor: crosshair;
      background:
        linear-gradient(to bottom, #ffffff 0%, rgba(255, 255, 255, 0) 100%),
        linear-gradient(
          to right,
          #ff0000 0%,
          #ffff00 16.6%,
          #00ff00 33.3%,
          #00ffff 50%,
          #0000ff 66.6%,
          #ff00ff 83.3%,
          #ff0000 100%
        );
    }

    .hs-thumb {
      position: absolute;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 3px solid #ffffff;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
      transform: translate(-50%, -50%);
      pointer-events: none;
    }

    /* Brightness Bar integrated below picker (Smart Life pill style) */
    .bright-bar {
      position: relative;
      height: 46px;
      background: rgba(255, 255, 255, 0.1);
      touch-action: none;
      cursor: ew-resize;
      overflow: hidden;
      display: flex;
      align-items: center;
      padding: 0 14px;
      gap: 8px;
    }

    .bright-bar.standalone {
      height: 92px;
      border-radius: 18px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      margin-top: 4px;
    }

    .bright-fill {
      position: absolute;
      inset: 0 auto 0 0;
      background: rgba(255, 255, 255, 0.92);
      transition: width 60ms linear;
      pointer-events: none;
    }

    .bright-label {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 600;
      color: #16181d;
      mix-blend-mode: normal;
      background: rgba(255, 255, 255, 0.72);
      padding: 3px 9px;
      border-radius: 99px;
      pointer-events: none;
    }

    .bright-label ha-icon {
      --mdc-icon-size: 18px;
    }

    /* Kelvin CCT slider */
    .cct-wrap {
      margin-bottom: 12px;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.14);
    }

    .cct-bar {
      position: relative;
      height: 52px;
      touch-action: none;
      cursor: ew-resize;
      background: linear-gradient(90deg, #ffab4c 0%, #fff3df 50%, #cde4ff 100%);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 14px;
    }

    .cct-thumb {
      position: absolute;
      top: 50%;
      width: 24px;
      height: 36px;
      border-radius: 10px;
      border: 3px solid #ffffff;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
      transform: translate(-50%, -50%);
      pointer-events: none;
    }

    .cct-tag {
      position: relative;
      z-index: 1;
      font-size: 12px;
      font-weight: 600;
      color: #1b1d22;
      background: rgba(255, 255, 255, 0.75);
      padding: 2px 8px;
      border-radius: 99px;
      pointer-events: none;
    }

    /* 12x5 Color Card Grid */
    .color-grid {
      display: grid;
      grid-template-columns: repeat(12, 1fr);
      width: 100%;
    }

    .color-cell {
      aspect-ratio: 1 / 1.08;
      border: none;
      padding: 0;
      margin: 0;
      cursor: pointer;
      position: relative;
      transition: transform 90ms ease;
    }

    .color-cell.selected {
      z-index: 2;
      outline: 2.5px solid #ffffff;
      border-radius: 6px;
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35), 0 4px 12px rgba(0, 0, 0, 0.35);
      transform: scale(1.06);
    }

    /* Favorites strip below Color Card */
    .fav-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 12px;
      padding: 2px 2px 0;
      overflow-x: auto;
      scrollbar-width: none;
    }

    .fav-row::-webkit-scrollbar {
      display: none;
    }

    .fav-label {
      font-size: 12px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.6));
      margin-right: 2px;
      flex-shrink: 0;
    }

    .fav-dot {
      position: relative;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 2px solid color-mix(in srgb, var(--primary-text-color, #ffffff) 26%, transparent);
      cursor: pointer;
      flex-shrink: 0;
      transition: transform 110ms ease, border-color 110ms ease;
    }

    .fav-dot:hover {
      transform: scale(1.08);
      border-color: var(--primary-text-color, #ffffff);
    }

    .fav-dot.removing {
      border-color: #ff6b6b;
    }

    .fav-dot .fav-x {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.45);
      color: #ffffff;
      font-size: 13px;
      font-weight: 700;
    }

    .fav-add {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1.5px dashed color-mix(in srgb, var(--primary-text-color, #ffffff) 38%, transparent);
      background: color-mix(in srgb, var(--primary-text-color, #ffffff) 6%, transparent);
      color: var(--primary-text-color, #ffffff);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
      flex-shrink: 0;
    }

    .fav-edit {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #ffffff) 18%, transparent);
      background: color-mix(in srgb, var(--primary-text-color, #ffffff) 6%, transparent);
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.7));
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
    }

    .fav-edit.active {
      background: rgba(255, 90, 90, 0.22);
      border-color: #ff6b6b;
      color: #ff8a8a;
    }

    .combo-bright-wrap {
      margin-top: 10px;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #ffffff) 12%, transparent);
    }

    /* Combination 6-column pie-chart grid (Screenshot 4) */
    .combo-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 12px 10px;
      padding: 6px 2px 4px;
      max-height: 248px;
      overflow-y: auto;
    }

    .combo-btn {
      aspect-ratio: 1;
      width: 100%;
      max-width: 48px;
      margin: 0 auto;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.14);
      cursor: pointer;
      padding: 0;
      transition: transform 110ms ease, box-shadow 130ms ease, border-color 130ms ease;
    }

    .combo-btn:hover {
      transform: scale(1.08);
    }

    .combo-btn.active {
      border-color: #ffffff;
      box-shadow: 0 0 0 2px var(--primary-color, #2b8cff), 0 4px 12px rgba(0, 0, 0, 0.4);
      transform: scale(1.06);
    }
  `;

  private _shouldEmitThrottled(force: boolean): boolean {
    if (force) return true;
    const now = performance.now();
    if (now - this._lastThrottleTs >= 120) {
      this._lastThrottleTs = now;
      return true;
    }
    return false;
  }

  private _selectTab(tab: LightSubTab): void {
    this.dispatchEvent(
      new CustomEvent("tab-change", { detail: { tab }, bubbles: true, composed: true })
    );
  }

  // --- 2D HS Colour Field Pointer Handlers ---
  private _updateHsFromPointer(e: PointerEvent, commit: boolean): void {
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const xRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const yRatio = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    const hue = Math.round(xRatio * 360) % 360;
    const sat = Math.round(yRatio * 100);
    this._dragHs = [hue, sat];

    if (this._shouldEmitThrottled(commit)) {
      this.dispatchEvent(
        new CustomEvent("hs-change", {
          detail: { hs: [hue, sat], commit },
          bubbles: true,
          composed: true,
        })
      );
    }
    if (commit) {
      this._dragHs = null;
    }
  }

  private _onHsDown(e: PointerEvent): void {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    this._updateHsFromPointer(e, false);
  }

  private _onHsMove(e: PointerEvent): void {
    if (!this._dragHs) return;
    e.preventDefault();
    this._updateHsFromPointer(e, false);
  }

  private _onHsUp(e: PointerEvent): void {
    if (!this._dragHs) return;
    e.preventDefault();
    this._updateHsFromPointer(e, true);
  }

  // --- Brightness Bar Pointer Handlers ---
  private _updateBrightFromPointer(e: PointerEvent, commit: boolean, isWhite: boolean): void {
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const pct = Math.max(1, Math.min(100, Math.round(ratio * 100)));
    this._dragBright = pct;

    if (this._shouldEmitThrottled(commit)) {
      this.dispatchEvent(
        new CustomEvent("brightness-change", {
          detail: { brightnessPct: pct, isWhite, commit },
          bubbles: true,
          composed: true,
        })
      );
    }
    if (commit) {
      this._dragBright = null;
    }
  }

  private _onBrightDown(e: PointerEvent, isWhite: boolean): void {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    this._updateBrightFromPointer(e, false, isWhite);
  }

  private _onBrightMove(e: PointerEvent, isWhite: boolean): void {
    if (this._dragBright === null) return;
    e.preventDefault();
    this._updateBrightFromPointer(e, false, isWhite);
  }

  private _onBrightUp(e: PointerEvent, isWhite: boolean): void {
    if (this._dragBright === null) return;
    e.preventDefault();
    this._updateBrightFromPointer(e, true, isWhite);
  }

  // --- Kelvin CCT Slider Pointer Handlers ---
  private _updateKelvinFromPointer(e: PointerEvent, commit: boolean): void {
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const k = Math.round(this.minKelvin + ratio * (this.maxKelvin - this.minKelvin));
    this._dragKelvin = k;

    if (this._shouldEmitThrottled(commit)) {
      this.dispatchEvent(
        new CustomEvent("kelvin-change", {
          detail: { kelvin: k, commit },
          bubbles: true,
          composed: true,
        })
      );
    }
    if (commit) {
      this._dragKelvin = null;
    }
  }

  private _onCctDown(e: PointerEvent): void {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    this._updateKelvinFromPointer(e, false);
  }

  private _onCctMove(e: PointerEvent): void {
    if (this._dragKelvin === null) return;
    e.preventDefault();
    this._updateKelvinFromPointer(e, false);
  }

  private _onCctUp(e: PointerEvent): void {
    if (this._dragKelvin === null) return;
    e.preventDefault();
    this._updateKelvinFromPointer(e, true);
  }

  private _pickColorCard(hs: [number, number]): void {
    this.dispatchEvent(
      new CustomEvent("hs-change", {
        detail: { hs, commit: true },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _pickCombination(palette: CombinationPalette): void {
    this.dispatchEvent(
      new CustomEvent("combination-select", {
        detail: { palette },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _addCurrentFavorite(): void {
    this.dispatchEvent(
      new CustomEvent("favorite-add", {
        detail: { hs: this._dragHs ?? this.hsColor },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _removeFavorite(index: number): void {
    this.dispatchEvent(
      new CustomEvent("favorite-remove", {
        detail: { index },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _renderBrightnessBar(standalone: boolean, isWhite: boolean) {
    const pct = this._dragBright ?? Math.max(1, this.brightnessPct || 100);
    return html`
      <div
        class="bright-bar ${standalone ? "standalone" : ""}"
        @pointerdown=${(e: PointerEvent) => this._onBrightDown(e, isWhite)}
        @pointermove=${(e: PointerEvent) => this._onBrightMove(e, isWhite)}
        @pointerup=${(e: PointerEvent) => this._onBrightUp(e, isWhite)}
        @pointercancel=${(e: PointerEvent) => this._onBrightUp(e, isWhite)}
      >
        <div class="bright-fill" style="width:${pct}%"></div>
        <span class="bright-label">
          <ha-icon icon="mdi:white-balance-sunny"></ha-icon>
          <span>${pct}%</span>
        </span>
      </div>
    `;
  }

  private _renderColourTab() {
    const [h, s] = this._dragHs ?? this.hsColor;
    const leftPct = ((h % 360) / 360) * 100;
    const topPct = Math.max(0, Math.min(100, s));
    return html`
      <div class="picker-card">
        <div
          class="hs-field"
          @pointerdown=${this._onHsDown}
          @pointermove=${this._onHsMove}
          @pointerup=${this._onHsUp}
          @pointercancel=${this._onHsUp}
        >
          <div
            class="hs-thumb"
            style="left:${leftPct}%; top:${topPct}%; background:${hsToCss(h, s, 100)};"
          ></div>
        </div>
        ${this._renderBrightnessBar(false, false)}
      </div>
    `;
  }

  private _renderWhiteTab() {
    const k = this._dragKelvin ?? this.kelvin;
    const kRatio = Math.max(
      0,
      Math.min(1, (k - this.minKelvin) / Math.max(1, this.maxKelvin - this.minKelvin))
    );
    return html`
      ${this.supportsColorTemp
        ? html`
            <div class="cct-wrap">
              <div
                class="cct-bar"
                @pointerdown=${this._onCctDown}
                @pointermove=${this._onCctMove}
                @pointerup=${this._onCctUp}
                @pointercancel=${this._onCctUp}
              >
                <span class="cct-tag">${this.minKelvin} K</span>
                <span class="cct-tag">${k} K</span>
                <span class="cct-tag">${this.maxKelvin} K</span>
                <div
                  class="cct-thumb"
                  style="left:${kRatio * 100}%; background:${kelvinToCss(k)};"
                ></div>
              </div>
            </div>
          `
        : ""}
      ${this._renderBrightnessBar(true, true)}
    `;
  }

  private _renderColorCardTab() {
    const [curH, curS] = this._dragHs ?? this.hsColor;
    const isClose = (h: number, s: number) => {
      const dh = Math.min(Math.abs(h - curH), 360 - Math.abs(h - curH));
      return dh <= 14 && Math.abs(s - curS) <= 12;
    };

    return html`
      <div class="picker-card">
        <div class="color-grid">
          ${COLOR_CARD_GRID.map((row) =>
            row.map(
              ([h, s]) => html`
                <button
                  class="color-cell ${isClose(h, s) ? "selected" : ""}"
                  style="background:${hsToCss(h, s, 100)}"
                  title="H ${h}° · S ${s}%"
                  @click=${() => this._pickColorCard([h, s])}
                ></button>
              `
            )
          )}
        </div>
        ${this._renderBrightnessBar(false, false)}
      </div>
      <div class="fav-row">
        <span class="fav-label">Favoriten</span>
        ${this.favorites.map(
          ([h, s], idx) => html`
            <button
              class="fav-dot ${this._editFavorites ? "removing" : ""}"
              style="background:${hsToCss(h, s, 100)}"
              title=${this._editFavorites ? "Favorit entfernen" : `Favorit H ${h}° S ${s}%`}
              @click=${() =>
                this._editFavorites ? this._removeFavorite(idx) : this._pickColorCard([h, s])}
              @contextmenu=${(e: Event) => {
                e.preventDefault();
                this._removeFavorite(idx);
              }}
            >
              ${this._editFavorites ? html`<span class="fav-x">✕</span>` : ""}
            </button>
          `
        )}
        <button class="fav-add" title="Aktuelle Farbe als Favorit speichern" @click=${this._addCurrentFavorite}>
          +
        </button>
        ${this.favorites.length > 0
          ? html`
              <button
                class="fav-edit ${this._editFavorites ? "active" : ""}"
                title=${this._editFavorites ? "Fertig" : "Favoriten löschen"}
                @click=${() => (this._editFavorites = !this._editFavorites)}
              >
                <ha-icon
                  icon=${this._editFavorites ? "mdi:check" : "mdi:trash-can-outline"}
                  style="--mdc-icon-size:16px"
                ></ha-icon>
              </button>
            `
          : ""}
      </div>
    `;
  }

  private _renderCombinationTab() {
    return html`
      <div class="combo-grid">
        ${COMBINATION_PALETTES.map(
          (pal) => html`
            <button
              class="combo-btn ${this.activeCombinationId === pal.id ? "active" : ""}"
              style="background:${paletteConicGradient(pal.colors)}"
              title=${pal.name}
              @click=${() => this._pickCombination(pal)}
            ></button>
          `
        )}
      </div>
      <div class="combo-bright-wrap">
        ${this._renderBrightnessBar(false, false)}
      </div>
    `;
  }

  render() {
    const tabs: Array<{ id: LightSubTab; label: string; visible: boolean }> = [
      { id: "colour", label: "Farbe", visible: this.supportsColor },
      { id: "white", label: "Weiß", visible: true },
      { id: "color_card", label: "Farbkarte", visible: this.supportsColor },
      { id: "combination", label: "Kombination", visible: this.supportsCombinations },
    ];

    return html`
      <div class="tabs-bar">
        ${tabs
          .filter((t) => t.visible)
          .map(
            (t) => html`
              <button
                class="tab-btn ${this.activeTab === t.id ? "active" : ""}"
                @click=${() => this._selectTab(t.id)}
              >
                ${t.label}
              </button>
            `
          )}
      </div>
      ${this.activeTab === "colour" ? this._renderColourTab() : ""}
      ${this.activeTab === "white" ? this._renderWhiteTab() : ""}
      ${this.activeTab === "color_card" ? this._renderColorCardTab() : ""}
      ${this.activeTab === "combination" ? this._renderCombinationTab() : ""}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "tuya-light-tabs": TuyaLightTabs;
  }
}
