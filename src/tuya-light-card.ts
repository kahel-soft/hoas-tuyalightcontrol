import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { hsToCss, withAlpha } from "./color-utils";
import {
  discoverRelatedEntities,
  formatCountdownSeconds,
  getBrightnessPct,
  getDisplaySegments,
  getEffectiveRgbicState,
  getGroupMemberEntityIds,
  getLightAccentCss,
  isEntityUnavailable,
} from "./ha-helpers";
import "./popup-sheet";
import type { TuyaLightPopup } from "./popup-sheet";
import type { HomeAssistant, TuyaLightControlCardConfig } from "./types";

@customElement("tuya-light-control-card")
export class TuyaLightControlCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: TuyaLightControlCardConfig;
  @state() private _popupOpen = false;

  private _portalEl: TuyaLightPopup | null = null;

  public setConfig(config: TuyaLightControlCardConfig): void {
    if (!config || !config.entity) {
      throw new Error("Bitte eine Licht-Entity (entity) konfigurieren.");
    }
    this._config = {
      preview_mode: "auto",
      strip_segments: 20,
      show_brightness_bar: true,
      interactive_tile_slider: false,
      ...config,
    };
  }

  public getCardSize(): number {
    return 2;
  }

  public getGridOptions() {
    return {
      rows: 2,
      columns: 6,
      min_rows: 1,
      min_columns: 4,
    };
  }

  /** Declarative Home Assistant Visual Card Editor (HA 2025/2026 native schema form). */
  public static getConfigForm() {
    return {
      schema: [
        {
          name: "entity",
          required: true,
          selector: { entity: { domain: "light" } },
        },
        {
          name: "name",
          selector: { text: {} },
        },
        {
          name: "preview_mode",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "auto", label: "Automatisch erkennen" },
                { value: "strip", label: "LED-Streifen (20 Segmente)" },
                { value: "bar", label: "Light Bar / Wandlicht" },
                { value: "floor_lamp", label: "Stehlampe (Hauptlicht + Sockel)" },
                { value: "bulb", label: "Lampe / Glühbirne" },
                { value: "none", label: "Keine Vorschau" },
              ],
            },
          },
        },
        {
          name: "show_brightness_bar",
          selector: { boolean: {} },
        },
        {
          name: "timer_entity",
          selector: { entity: { domain: "number" } },
        },
        {
          name: "favorites_helper",
          selector: { entity: { domain: "input_text" } },
        },
      ],
      computeLabel: (schema: { name: string }) => {
        const labels: Record<string, string> = {
          entity: "Licht-Entity",
          name: "Anzeigename (optional)",
          preview_mode: "Vorschau-Typ im Pop-up",
          show_brightness_bar: "Helligkeitsleiste auf Kachel anzeigen",
          timer_entity: "Countdown-Timer Entity (optional, sonst automatisch)",
          favorites_helper: "Favoriten input_text Helfer (optional für Nicht-Admin-Tablets)",
        };
        return labels[schema.name] || schema.name;
      },
    };
  }

  public static getStubConfig(hass?: HomeAssistant): TuyaLightControlCardConfig {
    const firstLight = Object.keys(hass?.states || {}).find((id) => id.startsWith("light."));
    return {
      type: "custom:tuya-light-control-card",
      entity: firstLight || "light.gaming_led_couch",
      preview_mode: "auto",
      show_brightness_bar: true,
    };
  }

  disconnectedCallback(): void {
    this._destroyPortal();
    super.disconnectedCallback();
  }

  updated(): void {
    this._syncPortal();
  }

  private _ensurePortal(): TuyaLightPopup {
    if (!this._portalEl) {
      const el = document.createElement("tuya-light-popup") as TuyaLightPopup;
      el.addEventListener("popup-close", () => {
        this._popupOpen = false;
        this._syncPortal();
      });
      el.addEventListener("hass-more-info", (e: Event) => {
        const ce = e as CustomEvent;
        this.dispatchEvent(
          new CustomEvent("hass-more-info", {
            detail: ce.detail,
            bubbles: true,
            composed: true,
          })
        );
      });
      document.body.appendChild(el);
      this._portalEl = el;
    }
    return this._portalEl;
  }

  private _syncPortal(): void {
    if (!this._popupOpen) {
      if (this._portalEl) {
        this._portalEl.open = false;
      }
      return;
    }
    const portal = this._ensurePortal();
    portal.hass = this.hass;
    portal.config = this._config;
    portal.open = true;
  }

  private _destroyPortal(): void {
    if (this._portalEl) {
      this._portalEl.remove();
      this._portalEl = null;
    }
  }

  private _toggleLight(e: Event): void {
    e.stopPropagation();
    if (!this.hass || !this._config) return;
    this.hass.callService("light", "toggle", { entity_id: this._config.entity });
  }

  private _openPopup(): void {
    this._popupOpen = true;
    this._syncPortal();
  }

  static styles = css`
    :host {
      display: block;
    }

    ha-card {
      position: relative;
      overflow: hidden;
      cursor: pointer;
      border-radius: var(--ha-card-border-radius, 20px);
      background: var(--ha-card-background, rgba(255, 255, 255, 0.08));
      backdrop-filter: blur(18px) saturate(135%);
      -webkit-backdrop-filter: blur(18px) saturate(135%);
      border: 1.5px solid var(--ha-card-border-color, rgba(255, 255, 255, 0.14));
      padding: 12px 14px;
      transition: border-color 180ms ease, box-shadow 220ms ease, transform 100ms ease;
    }

    ha-card:active {
      transform: scale(0.985);
    }

    .row {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    ha-card.unavailable {
      opacity: 0.65;
    }

    .icon-btn {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #ffffff) 14%, transparent);
      background: color-mix(in srgb, var(--primary-text-color, #ffffff) 8%, transparent);
      color: var(--primary-text-color, #ffffff);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      cursor: pointer;
      transition: background 160ms ease, box-shadow 180ms ease, color 160ms ease;
    }

    .info {
      min-width: 0;
      flex: 1;
    }

    .name {
      font-size: 15px;
      font-weight: 600;
      color: var(--primary-text-color, #ffffff);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .status {
      font-size: 12px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.65));
      margin-top: 2px;
      display: flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .mini-dots {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      flex-shrink: 0;
    }

    .mini-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.25);
    }

    .progress-track {
      height: 5px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.12);
      margin-top: 10px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      border-radius: 99px;
      transition: width 160ms ease, background 180ms ease;
    }
  `;

  render() {
    if (!this._config || !this.hass) return html``;

    const st = this.hass.states[this._config.entity];
    if (!st) {
      return html`
        <ha-card>
          <div class="name">Entity nicht gefunden: ${this._config.entity}</div>
        </ha-card>
      `;
    }

    const isUnavailable = isEntityUnavailable(st);
    const isOn = st.state === "on";
    const name = this._config.name || String(st.attributes?.friendly_name || st.entity_id);
    const icon = isUnavailable
      ? "mdi:wifi-off"
      : String(st.attributes?.icon || "mdi:led-strip-variant");
    const bPct = getBrightnessPct(st);
    const accent = getLightAccentCss(st);
    const rgbic = getEffectiveRgbicState(this.hass, this._config.entity);
    const groupMembers = getGroupMemberEntityIds(this.hass, this._config.entity);
    const related = discoverRelatedEntities(this.hass, this._config);
    const timerSec =
      related.countdownEntity && this.hass.states[related.countdownEntity]
        ? Number(this.hass.states[related.countdownEntity].state) || 0
        : 0;

    // Sample up to 4 distinct preview dots for multi-color strip/scene state
    const miniDots: string[] = [];
    if (isOn) {
      if (rgbic?.mode === "dreamlight_scene" && rgbic.active_scene_colors?.length) {
        for (const [h, s] of rgbic.active_scene_colors.slice(0, 4)) {
          miniDots.push(hsToCss(h, s, 100));
        }
      } else if (rgbic?.mode === "paint") {
        const segs = getDisplaySegments(this.hass, this._config.entity, 20);
        for (const idx of [0, 6, 13, 19]) {
          const seg = segs[idx];
          if (seg) miniDots.push(hsToCss(seg[0], seg[1], 100));
        }
      } else {
        miniDots.push(accent);
      }
    }

    let statusText = isUnavailable
      ? "Nicht erreichbar"
      : groupMembers.length > 0
        ? `${groupMembers.length} Lichter · Aus`
        : "Aus";
    if (isOn) {
      const prefix = groupMembers.length > 0 ? `${groupMembers.length} Lichter · ` : "";
      if (rgbic?.mode === "music" || String(st.attributes?.effect || "").toLowerCase() === "music") {
        statusText = `${prefix}Musik-Modus`;
      } else if (rgbic?.mode === "dreamlight_scene" && rgbic.active_scene_id) {
        statusText = `${prefix}Szene · ${bPct}%`;
      } else if (rgbic?.mode === "paint") {
        statusText = `${prefix}Segment-Farben · ${bPct}%`;
      } else {
        statusText = `${prefix}An · ${bPct}%`;
      }
      if (timerSec > 0) {
        statusText += ` · ⏱ ${formatCountdownSeconds(timerSec)}`;
      }
    }

    return html`
      <ha-card
        class=${isUnavailable ? "unavailable" : ""}
        style=${isOn
          ? `border-color: ${withAlpha(accent, 0.55)}; box-shadow: 0 4px 22px ${withAlpha(accent, 0.18)};`
          : ""}
        @click=${this._openPopup}
      >
        <div class="row">
          <button
            class="icon-btn"
            style=${isOn
              ? `background: ${withAlpha(accent, 0.2)}; border-color: ${withAlpha(accent, 0.55)}; color: ${accent}; box-shadow: 0 0 14px ${withAlpha(accent, 0.28)};`
              : ""}
            title=${isUnavailable ? "Nicht erreichbar" : isOn ? "Ausschalten" : "Einschalten"}
            ?disabled=${isUnavailable}
            @click=${this._toggleLight}
          >
            <ha-icon icon=${icon}></ha-icon>
          </button>

          <div class="info">
            <div class="name">${name}</div>
            <div class="status">${statusText}</div>
          </div>

          ${miniDots.length
            ? html`
                <div class="mini-dots">
                  ${miniDots.map(
                    (c) => html`<span class="mini-dot" style="background:${c}"></span>`
                  )}
                </div>
              `
            : ""}
        </div>

        ${this._config.show_brightness_bar !== false
          ? html`
              <div class="progress-track">
                <div
                  class="progress-fill"
                  style="width:${isOn ? bPct : 0}%; background:${miniDots.length > 1
                    ? `linear-gradient(90deg, ${miniDots.join(", ")})`
                    : accent};"
                ></div>
              </div>
            `
          : ""}
      </ha-card>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "tuya-light-control-card": TuyaLightControlCard;
  }
}
