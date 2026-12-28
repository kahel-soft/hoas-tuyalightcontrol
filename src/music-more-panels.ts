import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { MUSIC_MODES } from "./color-utils";
import { formatCountdownSeconds } from "./ha-helpers";
import type { HassEntity, HomeAssistant, RelatedDeviceEntities } from "./types";

const POWER_MEMORY_LABELS: Record<string, string> = {
  initial: "Standard (Werkseinstellung)",
  memory: "Letzter Zustand (Memory)",
  custom: "Benutzerdefiniert",
};

const TIMER_PRESETS: ReadonlyArray<{ label: string; seconds: number }> = [
  { label: "Aus", seconds: 0 },
  { label: "15 Min", seconds: 900 },
  { label: "30 Min", seconds: 1800 },
  { label: "1 Std", seconds: 3600 },
  { label: "2 Std", seconds: 7200 },
];

@customElement("tuya-music-panel")
export class TuyaMusicPanel extends LitElement {
  @property({ type: Boolean }) active = false;
  @property({ type: Boolean }) supportsAdvancedMusic = false;

  @state() private _mode = "rock";
  @state() private _sensitivity = 60;

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .music-card {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 18px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .title {
      font-size: 16px;
      font-weight: 700;
    }

    .subtitle {
      font-size: 12px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.62));
      margin-top: 2px;
    }

    .toggle-btn {
      border: none;
      border-radius: 999px;
      padding: 10px 18px;
      font: inherit;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      background: rgba(255, 255, 255, 0.14);
      color: var(--primary-text-color, #ffffff);
      transition: background 140ms ease;
    }

    .toggle-btn.active {
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
      box-shadow: 0 4px 16px rgba(43, 140, 255, 0.4);
    }

    .mode-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .mode-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding: 12px 8px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.05);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .mode-btn.active {
      border-color: var(--primary-color, #2b8cff);
      background: rgba(43, 140, 255, 0.2);
    }

    .slider-row {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .slider-row label {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.72));
    }

    .slider-row input {
      width: 100%;
      accent-color: var(--primary-color, #2b8cff);
    }
  `;

  private _emitMusic(enable = true): void {
    this.dispatchEvent(
      new CustomEvent("music-apply", {
        detail: {
          enabled: enable,
          mode: this._mode,
          sensitivity: this._sensitivity,
        },
        bubbles: true,
        composed: true,
      })
    );
  }

  render() {
    return html`
      <div class="music-card">
        <div class="head">
          <div>
            <div class="title">Musik-Synchronisation</div>
            <div class="subtitle">Reagiert über das integrierte Controller-Mikrofon</div>
          </div>
          <button
            class="toggle-btn ${this.active ? "active" : ""}"
            @click=${() => this._emitMusic(!this.active)}
          >
            ${this.active ? "Aktiv" : "Starten"}
          </button>
        </div>

        ${this.supportsAdvancedMusic
          ? html`
              <div class="mode-grid">
                ${MUSIC_MODES.map(
                  (m) => html`
                    <button
                      class="mode-btn ${this._mode === m.id && this.active ? "active" : ""}"
                      @click=${() => {
                        this._mode = m.id;
                        this._emitMusic(true);
                      }}
                    >
                      <ha-icon icon=${m.icon}></ha-icon>
                      <span>${m.label}</span>
                    </button>
                  `
                )}
              </div>

              <div class="slider-row">
                <label><span>Mikrofon-Empfindlichkeit</span><span>${this._sensitivity}%</span></label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  .value=${String(this._sensitivity)}
                  @change=${(e: Event) => {
                    this._sensitivity = Number((e.target as HTMLInputElement).value);
                    this._emitMusic(true);
                  }}
                />
              </div>
            `
          : ""}
      </div>
    `;
  }
}

@customElement("tuya-more-panel")
export class TuyaMorePanel extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) stateObj?: HassEntity;
  @property({ attribute: false }) related?: RelatedDeviceEntities;

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .stack {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 360px;
      overflow-y: auto;
    }

    .block {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 16px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .block-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
      font-weight: 600;
    }

    .pill-value {
      font-size: 12px;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.1);
      color: var(--primary-text-color, #ffffff);
    }

    .preset-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .preset-btn {
      flex: 1;
      min-width: 56px;
      padding: 8px 6px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.05);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .preset-btn.active {
      background: var(--primary-color, #2b8cff);
      border-color: var(--primary-color, #2b8cff);
      color: #ffffff;
    }

    .row-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 14px;
    }

    .row-item select,
    .row-item input[type="number"] {
      background: rgba(0, 0, 0, 0.25);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: var(--primary-text-color, #ffffff);
      border-radius: 10px;
      padding: 6px 10px;
      font: inherit;
      font-size: 13px;
      min-width: 88px;
    }

    .action-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 14px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.06);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
    }

    .switch-pill {
      border: none;
      border-radius: 999px;
      padding: 6px 14px;
      font: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      background: rgba(255, 255, 255, 0.12);
      color: var(--primary-text-color, #ffffff);
    }

    .switch-pill.on {
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
    }
  `;

  private _setCountdown(seconds: number): void {
    const targets = this.related?.countdownEntities?.length
      ? this.related.countdownEntities
      : this.related?.countdownEntity
        ? [this.related.countdownEntity]
        : [];
    if (!this.hass || !targets.length) return;
    void Promise.all(
      targets.map((eid) =>
        this.hass!.callService("number", "set_value", { entity_id: eid, value: seconds })
      )
    );
  }

  private _setPixelCount(val: number): void {
    const eid = this.related?.pixelCountEntity;
    if (!this.hass || !eid || !Number.isFinite(val)) return;
    this.hass.callService("number", "set_value", {
      entity_id: eid,
      value: Math.max(1, Math.min(1000, Math.round(val))),
    });
  }

  private _setColorOrder(option: string): void {
    const eid = this.related?.colorOrderEntity;
    if (!this.hass || !eid) return;
    this.hass.callService("select", "select_option", { entity_id: eid, option });
  }

  private _setPowerMemory(option: string): void {
    const eid = this.related?.powerMemoryEntity;
    if (!this.hass || !eid) return;
    this.hass.callService("select", "select_option", { entity_id: eid, option });
  }

  private _toggleDnd(): void {
    const eid = this.related?.doNotDisturbEntity;
    if (!this.hass || !eid) return;
    this.hass.callService("switch", "toggle", { entity_id: eid });
  }

  private _stopEffect(): void {
    this.dispatchEvent(
      new CustomEvent("device-effect-select", {
        detail: { effect: "off" },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _openMoreInfo(): void {
    this.dispatchEvent(
      new CustomEvent("open-native-more-info", {
        bubbles: true,
        composed: true,
      })
    );
  }

  render() {
    const countdownState = this.related?.countdownEntity
      ? this.hass?.states?.[this.related.countdownEntity]
      : undefined;
    const countdownSec = countdownState ? Number(countdownState.state) || 0 : 0;

    const pixelState = this.related?.pixelCountEntity
      ? this.hass?.states?.[this.related.pixelCountEntity]
      : undefined;
    const orderState = this.related?.colorOrderEntity
      ? this.hass?.states?.[this.related.colorOrderEntity]
      : undefined;
    const dndState = this.related?.doNotDisturbEntity
      ? this.hass?.states?.[this.related.doNotDisturbEntity]
      : undefined;
    const powerMemState = this.related?.powerMemoryEntity
      ? this.hass?.states?.[this.related.powerMemoryEntity]
      : undefined;

    return html`
      <div class="stack">
        ${countdownState
          ? html`
              <div class="block">
                <div class="block-head">
                  <span>
                    Countdown-Timer${(this.related?.countdownEntities?.length ?? 0) > 1
                      ? ` (${this.related!.countdownEntities.length} synchron)`
                      : ""}
                  </span>
                  <span class="pill-value">${formatCountdownSeconds(countdownSec)}</span>
                </div>
                <div class="preset-row">
                  ${TIMER_PRESETS.map(
                    (p) => html`
                      <button
                        class="preset-btn ${Math.abs(countdownSec - p.seconds) <= 5 &&
                        (p.seconds > 0 || countdownSec === 0)
                          ? "active"
                          : ""}"
                        @click=${() => this._setCountdown(p.seconds)}
                      >
                        ${p.label}
                      </button>
                    `
                  )}
                </div>
              </div>
            `
          : ""}

        ${pixelState || orderState || dndState || powerMemState
          ? html`
              <div class="block">
                <div class="block-head"><span>Streifen- &amp; Geräteparameter</span></div>
                ${pixelState
                  ? html`
                      <div class="row-item">
                        <span>LED-Pixelanzahl</span>
                        <input
                          type="number"
                          min="1"
                          max="1000"
                          .value=${String(Math.round(Number(pixelState.state) || 0))}
                          @change=${(e: Event) =>
                            this._setPixelCount(Number((e.target as HTMLInputElement).value))}
                        />
                      </div>
                    `
                  : ""}
                ${orderState
                  ? html`
                      <div class="row-item">
                        <span>Farbreihenfolge</span>
                        <select
                          .value=${orderState.state}
                          @change=${(e: Event) =>
                            this._setColorOrder((e.target as HTMLSelectElement).value)}
                        >
                          ${((orderState.attributes?.options as string[]) || []).map(
                            (opt) => html`<option value=${opt}>${opt}</option>`
                          )}
                        </select>
                      </div>
                    `
                  : ""}
                ${powerMemState
                  ? html`
                      <div class="row-item">
                        <span>Einschaltverhalten</span>
                        <select
                          .value=${powerMemState.state}
                          @change=${(e: Event) =>
                            this._setPowerMemory((e.target as HTMLSelectElement).value)}
                        >
                          ${((powerMemState.attributes?.options as string[]) || []).map(
                            (opt) =>
                              html`<option value=${opt}>${POWER_MEMORY_LABELS[opt] || opt}</option>`
                          )}
                        </select>
                      </div>
                    `
                  : ""}
                ${dndState
                  ? html`
                      <div class="row-item">
                        <span>Nicht stören (Power-Memory)</span>
                        <button
                          class="switch-pill ${dndState.state === "on" ? "on" : ""}"
                          @click=${this._toggleDnd}
                        >
                          ${dndState.state === "on" ? "Ein" : "Aus"}
                        </button>
                      </div>
                    `
                  : ""}
              </div>
            `
          : ""}

        <button class="action-btn" @click=${this._stopEffect}>
          <span>Aktiven Effekt / Szene beenden</span>
          <ha-icon icon="mdi:stop-circle-outline"></ha-icon>
        </button>

        <button class="action-btn" @click=${this._openMoreInfo}>
          <span>Home Assistant Geräte-Details öffnen</span>
          <ha-icon icon="mdi:chevron-right"></ha-icon>
        </button>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "tuya-music-panel": TuyaMusicPanel;
    "tuya-more-panel": TuyaMorePanel;
  }
}
