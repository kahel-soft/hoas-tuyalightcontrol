import { LitElement, css, html, svg } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { ANIMATION_OPTIONS, hsToCss, interpolateWaveDots } from "./color-utils";
import type { DreamlightScene, SceneCategory, SegmentColor } from "./types";

interface HaSceneSummary {
  entity_id: string;
  name: string;
  icon: string;
  entityCount: number;
}

@customElement("tuya-scene-panel")
export class TuyaScenePanel extends LitElement {
  @property({ type: Array }) presets: DreamlightScene[] = [];
  @property({ type: Array }) diyScenes: DreamlightScene[] = [];
  @property({ type: Array }) haScenes: HaSceneSummary[] = [];
  @property({ type: Array }) deviceEffects: string[] = [];
  @property({ type: String }) activeSceneId: string | null = null;
  @property({ type: String }) activeEffect: string | null = null;
  @property({ type: Boolean }) supportsDreamlight = false;
  @property({ type: Boolean }) supportsPaint = false;
  @property({ type: Array }) currentSegments: SegmentColor[] = [];
  @property({ type: Boolean }) currentGradient = false;

  @state() private _category: SceneCategory = "scenery";
  @state() private _editorOpen = false;
  @state() private _editMode: "dreamlight" | "segments" = "dreamlight";
  @state() private _editName = "Meine Szene";
  @state() private _editAnimation = "flowing";
  @state() private _editSpeed = 75;
  @state() private _editBrightness = 100;
  @state() private _editSegmented = true;
  @state() private _editReverse = false;
  @state() private _editColors: Array<[number, number]> = [
    [195, 95],
    [265, 92],
    [320, 90],
  ];
  @state() private _editingColorIdx = 0;

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .cat-row {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 2px 12px;
      overflow-x: auto;
      scrollbar-width: none;
    }

    .cat-row::-webkit-scrollbar {
      display: none;
    }

    .cat-btn {
      position: relative;
      background: transparent;
      border: none;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.6));
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      padding: 7px 10px;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .cat-btn.active {
      color: var(--primary-text-color, #ffffff);
      font-weight: 700;
    }

    .cat-btn.active::after {
      content: "";
      position: absolute;
      left: 50%;
      bottom: 0;
      transform: translateX(-50%);
      width: 16px;
      height: 3px;
      border-radius: 99px;
      background: var(--primary-text-color, #ffffff);
    }

    .add-btn {
      margin-left: auto;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .scene-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 360px;
      overflow-y: auto;
      padding-right: 2px;
    }

    .scene-card {
      position: relative;
      width: 100%;
      text-align: left;
      background: rgba(255, 255, 255, 0.06);
      border: 1.5px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      padding: 13px 16px 12px;
      cursor: pointer;
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      transition: border-color 140ms ease, background 140ms ease, transform 100ms ease;
    }

    .scene-card:hover {
      background: rgba(255, 255, 255, 0.09);
    }

    .scene-card.active {
      border-color: var(--primary-color, #2563eb);
      background: rgba(37, 99, 235, 0.14);
      box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.35), inset 0 0 20px rgba(37, 99, 235, 0.14);
    }

    .scene-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }

    .scene-name {
      font-size: 15px;
      font-weight: 600;
    }

    .scene-meta {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .badge {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 999px;
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
    }

    .badge.subtle {
      background: rgba(255, 255, 255, 0.12);
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.8));
      font-weight: 500;
    }

    .del-btn {
      background: rgba(255, 80, 80, 0.18);
      border: none;
      color: #ff8e8e;
      border-radius: 999px;
      width: 26px;
      height: 26px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .wave-svg {
      width: 100%;
      height: 26px;
      display: block;
      overflow: visible;
    }

    .section-title {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.55));
      margin: 8px 4px 4px;
    }

    .effect-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .effect-chip {
      padding: 8px 14px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }

    .effect-chip.active {
      background: rgba(43, 140, 255, 0.25);
      border-color: var(--primary-color, #2b8cff);
    }

    .empty-msg {
      text-align: center;
      padding: 28px 16px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.6));
      font-size: 14px;
    }

    /* DIY Editor */
    .editor-box {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 18px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 380px;
      overflow-y: auto;
    }

    .editor-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 15px;
      font-weight: 700;
    }

    .seg-toggle {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      background: rgba(0, 0, 0, 0.22);
      padding: 4px;
      border-radius: 12px;
    }

    .seg-toggle button {
      border: none;
      background: transparent;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.7));
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      padding: 7px 8px;
      border-radius: 9px;
      cursor: pointer;
    }

    .seg-toggle button.active {
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .field label {
      font-size: 12px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.72));
      display: flex;
      justify-content: space-between;
    }

    .field input[type="text"],
    .field select {
      background: rgba(0, 0, 0, 0.26);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: var(--primary-text-color, #ffffff);
      border-radius: 10px;
      padding: 8px 10px;
      font: inherit;
      font-size: 14px;
    }

    .field input[type="range"] {
      width: 100%;
      accent-color: var(--primary-color, #2b8cff);
    }

    .stops-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .stop-dot {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.28);
      cursor: pointer;
    }

    .stop-dot.active {
      border-color: #ffffff;
      box-shadow: 0 0 0 2px var(--primary-color, #2b8cff);
    }

    .stop-mini-btn {
      height: 32px;
      padding: 0 10px;
      border-radius: 999px;
      border: 1px dashed rgba(255, 255, 255, 0.35);
      background: rgba(255, 255, 255, 0.06);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 13px;
      cursor: pointer;
    }

    .hue-bar {
      height: 18px;
      border-radius: 99px;
      background: linear-gradient(90deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000);
      margin-bottom: 4px;
    }

    .editor-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
      margin-top: 4px;
    }

    .btn {
      border: none;
      border-radius: 12px;
      padding: 9px 14px;
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    .btn.secondary {
      background: rgba(255, 255, 255, 0.1);
      color: var(--primary-text-color, #ffffff);
    }

    .btn.primary {
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
    }
  `;

  private _renderWavePreview(colors: ReadonlyArray<[number, number]>) {
    const dots = interpolateWaveDots(colors, 20);
    return html`
      <svg class="wave-svg" viewBox="0 0 300 26" aria-hidden="true">
        ${dots.map((fill, i) => {
          const x = 8 + i * 14.9;
          const y = 13 + Math.sin((i / 19) * Math.PI * 2.15) * 4.2;
          return svg`
            <circle cx=${x} cy=${y} r="4.3" fill=${fill} />
          `;
        })}
      </svg>
    `;
  }

  private _activateDreamlight(scene: DreamlightScene): void {
    this.dispatchEvent(
      new CustomEvent("dreamlight-scene-select", {
        detail: { scene },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _deleteDiy(e: Event, sceneId: string): void {
    e.stopPropagation();
    this.dispatchEvent(
      new CustomEvent("diy-scene-delete", {
        detail: { id: sceneId },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _activateHaScene(entityId: string): void {
    this.dispatchEvent(
      new CustomEvent("ha-scene-select", {
        detail: { entityId },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _activateDeviceEffect(effect: string): void {
    this.dispatchEvent(
      new CustomEvent("device-effect-select", {
        detail: { effect },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _previewDiyDraft(): void {
    if (this._editMode === "segments") return;
    this.dispatchEvent(
      new CustomEvent("dreamlight-scene-select", {
        detail: {
          scene: {
            id: "",
            name: this._editName,
            category: "diy",
            scene_type: "dreamlight",
            animation: this._editAnimation,
            speed: this._editSpeed,
            brightness: this._editBrightness,
            segmented: this._editSegmented,
            direction_reverse: this._editReverse,
            colors: this._editColors,
          } satisfies DreamlightScene,
        },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _saveDiyDraft(): void {
    const payload =
      this._editMode === "segments"
        ? {
            name: this._editName.trim() || "Mein Streifen",
            scene_type: "segments",
            segments: this.currentSegments,
            gradient: this.currentGradient,
            brightness_pct: this._editBrightness,
          }
        : {
            name: this._editName.trim() || "Neue Szene",
            scene_type: "dreamlight",
            animation: this._editAnimation,
            speed: this._editSpeed,
            brightness_pct: this._editBrightness,
            segmented: this._editSegmented,
            direction_reverse: this._editReverse,
            colors: this._editColors,
          };

    this.dispatchEvent(
      new CustomEvent("diy-scene-save", {
        detail: payload,
        bubbles: true,
        composed: true,
      })
    );
    this._editorOpen = false;
    this._category = "diy";
  }

  private _renderDiyEditor() {
    const activeStop = this._editColors[this._editingColorIdx] ?? [195, 95];
    const segPreviewColors: Array<[number, number]> = this.currentSegments
      .filter((s): s is [number, number, number] => Array.isArray(s))
      .map(([h, s]) => [h, s]);

    return html`
      <div class="editor-box">
        <div class="editor-title">
          <span>Neue DIY-Szene</span>
          <button class="btn secondary" @click=${() => (this._editorOpen = false)}>Abbrechen</button>
        </div>

        ${this.supportsPaint
          ? html`
              <div class="seg-toggle">
                <button
                  class=${this._editMode === "dreamlight" ? "active" : ""}
                  @click=${() => (this._editMode = "dreamlight")}
                >
                  Animiert (DP 51)
                </button>
                <button
                  class=${this._editMode === "segments" ? "active" : ""}
                  @click=${() => (this._editMode = "segments")}
                >
                  Aktuelles Streifen-Muster
                </button>
              </div>
            `
          : ""}

        <div class="field">
          <label>Name</label>
          <input
            type="text"
            .value=${this._editName}
            @input=${(e: Event) => (this._editName = (e.target as HTMLInputElement).value)}
          />
        </div>

        ${this._renderWavePreview(
          this._editMode === "segments"
            ? segPreviewColors.length
              ? segPreviewColors
              : [[220, 85]]
            : this._editColors
        )}

        ${this._editMode === "dreamlight"
          ? html`
              <div class="field">
                <label>Animation</label>
                <select
                  .value=${this._editAnimation}
                  @change=${(e: Event) =>
                    (this._editAnimation = (e.target as HTMLSelectElement).value)}
                >
                  ${ANIMATION_OPTIONS.map(
                    (opt) => html`<option value=${opt.id}>${opt.label}</option>`
                  )}
                </select>
              </div>

              <div class="field">
                <label><span>Geschwindigkeit</span><span>${this._editSpeed}%</span></label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  .value=${String(this._editSpeed)}
                  @input=${(e: Event) =>
                    (this._editSpeed = Number((e.target as HTMLInputElement).value))}
                />
              </div>

              <div class="field">
                <label><span>Helligkeit</span><span>${this._editBrightness}%</span></label>
                <input
                  type="range"
                  min="5"
                  max="100"
                  .value=${String(this._editBrightness)}
                  @input=${(e: Event) =>
                    (this._editBrightness = Number((e.target as HTMLInputElement).value))}
                />
              </div>

              <div class="field">
                <label>Farbpalette (max. 8 Farben)</label>
                <div class="stops-row">
                  ${this._editColors.map(
                    ([h, s], i) => html`
                      <button
                        class="stop-dot ${this._editingColorIdx === i ? "active" : ""}"
                        style="background:${hsToCss(h, s, 100)}"
                        @click=${() => (this._editingColorIdx = i)}
                      ></button>
                    `
                  )}
                  ${this._editColors.length < 8
                    ? html`<button
                        class="stop-mini-btn"
                        @click=${() => {
                          this._editColors = [...this._editColors, [(activeStop[0] + 55) % 360, 95]];
                          this._editingColorIdx = this._editColors.length - 1;
                        }}
                      >
                        + Farbe
                      </button>`
                    : ""}
                  ${this._editColors.length > 1
                    ? html`<button
                        class="stop-mini-btn"
                        @click=${() => {
                          this._editColors = this._editColors.filter(
                            (_, i) => i !== this._editingColorIdx
                          );
                          this._editingColorIdx = Math.max(0, this._editingColorIdx - 1);
                        }}
                      >
                        Entfernen
                      </button>`
                    : ""}
                </div>
              </div>

              <div class="field">
                <label><span>Farbton</span><span>${activeStop[0]}°</span></label>
                <div class="hue-bar"></div>
                <input
                  type="range"
                  min="0"
                  max="359"
                  .value=${String(activeStop[0])}
                  @input=${(e: Event) => {
                    const h = Number((e.target as HTMLInputElement).value);
                    const next = [...this._editColors];
                    next[this._editingColorIdx] = [h, activeStop[1]];
                    this._editColors = next;
                  }}
                />
              </div>

              <div class="field">
                <label><span>Sättigung</span><span>${activeStop[1]}%</span></label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  .value=${String(activeStop[1])}
                  @input=${(e: Event) => {
                    const s = Number((e.target as HTMLInputElement).value);
                    const next = [...this._editColors];
                    next[this._editingColorIdx] = [activeStop[0], s];
                    this._editColors = next;
                  }}
                />
              </div>
            `
          : html`
              <div class="empty-msg" style="padding:8px 4px">
                Speichert deine aktuell auf dem Streifen bemalten 20 Segmente dauerhaft als DIY-Szene in Home Assistant.
              </div>
            `}

        <div class="editor-actions">
          ${this._editMode === "dreamlight"
            ? html`<button class="btn secondary" @click=${this._previewDiyDraft}>Live testen</button>`
            : ""}
          <button class="btn primary" @click=${this._saveDiyDraft}>Dauerhaft speichern</button>
        </div>
      </div>
    `;
  }

  private _renderDreamlightList(items: DreamlightScene[], isDiy: boolean) {
    if (!items.length) {
      return html`
        <div class="empty-msg">
          ${isDiy
            ? "Noch keine eigenen DIY-Szenen gespeichert. Tippe oben rechts auf „Add +“."
            : "Keine Szenen in dieser Kategorie."}
        </div>
      `;
    }
    return html`
      <div class="scene-list">
        ${items.map(
          (scene) => html`
            <button
              class="scene-card ${this.activeSceneId === scene.id ? "active" : ""}"
              @click=${() => this._activateDreamlight(scene)}
            >
              <div class="scene-head">
                <span class="scene-name">${scene.name}</span>
                <span class="scene-meta">
                  ${isDiy ? html`<span class="badge">DIY</span>` : ""}
                  ${isDiy
                    ? html`<span
                        class="del-btn"
                        role="button"
                        title="DIY-Szene löschen"
                        @click=${(e: Event) => this._deleteDiy(e, scene.id)}
                      >
                        ✕
                      </span>`
                    : ""}
                </span>
              </div>
              ${this._renderWavePreview(scene.colors)}
            </button>
          `
        )}
      </div>
    `;
  }

  private _renderHaTab() {
    return html`
      <div class="scene-list">
        ${this.deviceEffects.length
          ? html`
              <div class="section-title">Geräte-Effekte</div>
              <div class="effect-chips">
                ${this.deviceEffects.map(
                  (eff) => html`
                    <button
                      class="effect-chip ${this.activeEffect === eff ? "active" : ""}"
                      @click=${() => this._activateDeviceEffect(eff)}
                    >
                      ${eff}
                    </button>
                  `
                )}
              </div>
            `
          : ""}

        <div class="section-title">Home Assistant Szenen</div>
        ${this.haScenes.length
          ? this.haScenes.map(
              (sc) => html`
                <button class="scene-card" @click=${() => this._activateHaScene(sc.entity_id)}>
                  <div class="scene-head" style="margin-bottom:0">
                    <span class="scene-name" style="display:inline-flex;align-items:center;gap:8px">
                      <ha-icon icon=${sc.icon}></ha-icon>
                      ${sc.name}
                    </span>
                    <span class="badge subtle">
                      ${sc.entityCount > 1 ? `Raumszene · ${sc.entityCount} Lichter` : "Einzelszene"}
                    </span>
                  </div>
                </button>
              `
            )
          : html`<div class="empty-msg">Keine HA-Szenen mit diesem Licht gefunden.</div>`}
      </div>
    `;
  }

  render() {
    if (this._editorOpen) {
      return this._renderDiyEditor();
    }

    const categories: Array<{ id: SceneCategory; label: string; visible: boolean }> = [
      { id: "diy", label: "DIY", visible: this.supportsDreamlight || this.supportsPaint },
      { id: "scenery", label: "Scenery", visible: this.supportsDreamlight },
      { id: "life", label: "Life", visible: this.supportsDreamlight },
      { id: "festival", label: "Festival", visible: this.supportsDreamlight },
      { id: "mood", label: "Mood", visible: this.supportsDreamlight },
      { id: "ha", label: "HA", visible: true },
    ];

    const visibleCats = categories.filter((c) => c.visible);
    const activeCat: SceneCategory = visibleCats.some((c) => c.id === this._category)
      ? this._category
      : visibleCats[0]?.id || "ha";

    return html`
      <div class="cat-row">
        ${visibleCats.map(
          (cat) => html`
            <button
              class="cat-btn ${activeCat === cat.id ? "active" : ""}"
              @click=${() => (this._category = cat.id)}
            >
              ${cat.label}
            </button>
          `
        )}
        ${this.supportsDreamlight || this.supportsPaint
          ? html`<button class="add-btn" @click=${() => (this._editorOpen = true)}>Add +</button>`
          : ""}
      </div>

      ${activeCat === "diy" ? this._renderDreamlightList(this.diyScenes, true) : ""}
      ${activeCat === "ha"
        ? this._renderHaTab()
        : activeCat !== "diy"
          ? this._renderDreamlightList(
              this.presets.filter((p) => p.category === activeCat),
              false
            )
          : ""}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "tuya-scene-panel": TuyaScenePanel;
  }
}
